"""
Real evacuation routing service using road network graph.

Aligned with:
  - PRD Feature 3 (Smart Evacuation Route)
  - TDD Section 7 (API: /evacuation-route)
  - TDD Section 11 (routing_service)

Uses NetworkX shortest_path on the road graph built from jaringan_jalan_banjarnegara.geojson.
"""

import math
import networkx as nx
from typing import Dict
from sqlalchemy.orm import Session
from app.utils import gis_data_loader
from app.models import database_models


def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great circle distance between two points on the earth in km."""
    R = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    a = math.sin(delta_phi / 2.0)**2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def _calculate_bearing(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the initial bearing from point 1 to point 2 in degrees."""
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_lambda = math.radians(lon2 - lon1)

    x = math.sin(delta_lambda) * math.cos(phi2)
    y = math.cos(phi1) * math.sin(phi2) - (math.sin(phi1) * math.cos(phi2) * math.cos(delta_lambda))
    
    initial_bearing = math.atan2(x, y)
    
    # Normalize to 0-360
    initial_bearing = math.degrees(initial_bearing)
    compass_bearing = (initial_bearing + 360) % 360
    return compass_bearing


def _generate_turn_instructions(path_coords: list) -> str:
    """
    Generate natural language turn-by-turn instructions based on path geometry.
    Groups straight segments together and only announces significant turns (>45 degrees).
    path_coords is a list of [lng, lat].
    """
    if len(path_coords) < 2:
        return "Anda sudah berada di titik aman."

    instructions = []
    current_distance = 0.0
    last_bearing = None
    
    for i in range(len(path_coords) - 1):
        lng1, lat1 = path_coords[i]
        lng2, lat2 = path_coords[i+1]
        
        # Calculate distance of this segment
        dist = _haversine(lat1, lng1, lat2, lng2) * 1000  # convert to meters
        current_distance += dist
        
        # Calculate bearing to the next point
        bearing = _calculate_bearing(lat1, lng1, lat2, lng2)
        
        if last_bearing is not None:
            # Calculate angle difference
            diff = (bearing - last_bearing + 180) % 360 - 180
            
            # If turn is significant, record the straight distance and the turn
            if abs(diff) > 45:
                # Add straight instruction first
                if current_distance > 10: # Only announce distance if > 10m
                    instructions.append(f"Jalan lurus searah aspal sejauh {int(current_distance)} meter.")
                
                # Add turn instruction
                if diff > 0 and diff < 135:
                    instructions.append("Belok kanan.")
                elif diff < 0 and diff > -135:
                    instructions.append("Belok kiri.")
                elif abs(diff) >= 135:
                    instructions.append("Putar balik jika memungkinkan, atau cari jalan lain.")
                    
                # Reset distance accumulator for the next straight segment
                current_distance = 0.0
                
        last_bearing = bearing

    # Add final leg instruction
    if current_distance > 10:
        instructions.append(f"Jalan lurus {int(current_distance)} meter hingga tiba di titik evakuasi yang aman.")
    else:
        instructions.append("Anda telah tiba di titik evakuasi yang aman.")

    if not instructions:
        return "Ikuti jalan menuju titik aman terdekat."
        
    return " ".join(instructions)


def calculate_evacuation_route(origin_lat: float, origin_lng: float, db: Session = None) -> Dict:
    """
    Calculate a dynamic evacuation route for immediate escape.
    
    Process:
    1. Find the nearest road node to the user's origin point.
    2. Search outward using gis_utils to find the absolute closest safe street segment.
    3. Compute shortest path via Dijkstra on the road graph.
    4. Convert path to GeoJSON LineString for frontend rendering.
    5. Estimate travel time (running / fast walking speed ~7 km/h).
    """
    
    # Ensure data is loaded
    gis_data_loader.load_road_network()
    graph = gis_data_loader.get_road_graph()
    
    # Step 1: Find nearest road node to origin
    origin_node, origin_dist = gis_data_loader.find_nearest_road_node(origin_lat, origin_lng)
    
    # Step 2: Use dynamic safe zone detection to get the destination node
    from app.utils.gis_utils import find_dynamic_escape_node
    dest_zone = find_dynamic_escape_node(origin_lat, origin_lng)
    
    dest_lat = dest_zone["latitude"]
    dest_lng = dest_zone["longitude"]
    
    # Step 3: Find nearest road node to destination (should be exact since dest_zone is a road node)
    dest_node, dest_dist = gis_data_loader.find_nearest_road_node(dest_lat, dest_lng)
    
    # Step 4: Compute shortest path (incorporating slope and dynamic hazard penalty weights)
    
    # Fetch active hazard reports
    active_hazards = []
    if db:
        active_hazards = db.query(database_models.HazardReport).all()

    def dynamic_hazard_weight(u, v, edge_attr):
        """Calculates edge weight by checking static slope penalty AND dynamic crowd-sourced hazards."""
        base_weight = edge_attr.get('penalty_weight', edge_attr.get('weight', 1.0))
        if not active_hazards:
            return base_weight
            
        # Get network node coordinates
        u_lon = graph.nodes[u].get('x')
        u_lat = graph.nodes[u].get('y')
        
        if u_lon is None or u_lat is None:
            return base_weight
            
        # Check node proximity against all known hazards
        for h in active_hazards:
            dist_km = _haversine(u_lat, u_lon, h.latitude, h.longitude)
            # If road node is within 100 meters (0.1 km) of a hazard, penalize heavily
            if dist_km < 0.1:
                return base_weight * 10000.0  # Dynamic crowd-sourced block
                
        return base_weight

    try:
        path_nodes = nx.shortest_path(graph, source=origin_node, target=dest_node, weight=dynamic_hazard_weight)
    except (nx.NetworkXNoPath, nx.NodeNotFound):
        # No path found — fall back to straight line
        return _fallback_route(origin_lat, origin_lng, dest_zone)
    
    # Step 5: Convert path nodes to coordinates
    path_coords = []
    # Add origin point first (where user actually stands)
    path_coords.append([origin_lng, origin_lat])
    
    for node in path_nodes:
        node_data = graph.nodes[node]
        path_coords.append([node_data['x'], node_data['y']])
    
    # Add destination point last
    path_coords.append([dest_lng, dest_lat])
    
    route_geometry = {
        "type": "LineString",
        "coordinates": path_coords
    }
    
    # Step 6: Calculate total distance
    total_distance_km = 0.0
    for i in range(len(path_coords) - 1):
        c1 = path_coords[i]
        c2 = path_coords[i + 1]
        total_distance_km += _haversine(c1[1], c1[0], c2[1], c2[0])
    
    # Step 7: Estimate time (running speed 7 km/h)
    estimated_time_minutes = (total_distance_km / 7.0) * 60
    
    # Step 8: Generate textual turn-by-turn instructions
    turn_instructions = _generate_turn_instructions(path_coords)
    
    return {
        "status": "success",
        "destination_id": dest_zone["id"],
        "destination_lat": dest_lat,
        "destination_lng": dest_lng,
        "distance_km": round(total_distance_km, 2),
        "estimated_time_minutes": round(estimated_time_minutes),
        "route_geometry": route_geometry,
        "path_nodes_count": len(path_nodes),
        "safety_reason": dest_zone.get("safety_reason", ""),
        "turn_by_turn_instructions": turn_instructions
    }


def _fallback_route(origin_lat: float, origin_lng: float, dest_zone: dict) -> Dict:
    """Fallback to straight-line route when graph routing fails."""
    dest_lat = dest_zone["latitude"]
    dest_lng = dest_zone["longitude"]
    distance_km = _haversine(origin_lat, origin_lng, dest_lat, dest_lng)
    
    mid_lat = (origin_lat + dest_lat) / 2
    mid_lng = (origin_lng + dest_lng) / 2
    
    route_geometry = {
        "type": "LineString",
        "coordinates": [
            [origin_lng, origin_lat],
            [mid_lng + 0.001, mid_lat],
            [dest_lng, dest_lat]
        ]
    }
    
    estimated_time_minutes = (distance_km / 7.0) * 60
    
    turn_instructions = _generate_turn_instructions(route_geometry["coordinates"])
    
    return {
        "status": "success (fallback)",
        "destination_id": dest_zone["id"],
        "destination_lat": dest_lat,
        "destination_lng": dest_lng,
        "distance_km": round(distance_km, 2),
        "estimated_time_minutes": round(estimated_time_minutes),
        "route_geometry": route_geometry,
        "path_nodes_count": 0,
        "safety_reason": dest_zone.get("safety_reason", ""),
        "turn_by_turn_instructions": turn_instructions
    }
