"""
GIS Data Loader — Loads all spatial data into memory once at server startup.

Data files (from data/ folder):
  - banjarnegara_slope.tif     : Raster kemiringan lereng (degrees)
  - banjarnegara_elevation.tif : Raster elevasi (meters above sea level)
  - jaringan_jalan_banjarnegara.geojson : Vektor jaringan jalan OSM
  - batas_banjarnegara.geojson : Polygon batas administratif

Aligned with TDD Section 5 (Data Pipeline) — pre-load and pre-compute.
"""

import os
import numpy as np
import rasterio
import geopandas as gpd
import networkx as nx
from shapely.geometry import Point, LineString
from scipy.spatial import cKDTree

# Path to the data directory (relative to backend/)
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data")

# --- Module-level cache (loaded once) ---
_slope_data = None
_slope_transform = None
_slope_crs = None
_slope_bounds = None

_elevation_data = None
_elevation_transform = None

_road_gdf = None
_boundary_gdf = None

_road_graph = None
_road_node_coords = None  # np.array of (lon, lat) for KDTree
_road_node_ids = None     # list of node IDs matching coords
_road_kdtree = None       # KDTree for fast nearest-node lookup


def _get_data_path(filename: str) -> str:
    """Get absolute path for a data file."""
    path = os.path.join(DATA_DIR, filename)
    if not os.path.exists(path):
        # Also check one level up (project root / data)
        alt_path = os.path.join(os.path.dirname(os.path.dirname(DATA_DIR)), "data", filename)
        if os.path.exists(alt_path):
            return alt_path
        raise FileNotFoundError(f"Data file not found: {path}")
    return path


def load_slope_raster():
    """Load slope raster into memory."""
    global _slope_data, _slope_transform, _slope_crs, _slope_bounds
    if _slope_data is not None:
        return
    
    path = _get_data_path("banjarnegara_slope.tif")
    with rasterio.open(path) as src:
        _slope_data = src.read(1)  # Band 1
        _slope_transform = src.transform
        _slope_crs = src.crs
        _slope_bounds = src.bounds
    print(f"[GIS Loader] Slope raster loaded: shape={_slope_data.shape}, bounds={_slope_bounds}")


def load_elevation_raster():
    """Load elevation raster into memory."""
    global _elevation_data, _elevation_transform
    if _elevation_data is not None:
        return
    
    path = _get_data_path("banjarnegara_elevation.tif")
    with rasterio.open(path) as src:
        _elevation_data = src.read(1)
        _elevation_transform = src.transform
    print(f"[GIS Loader] Elevation raster loaded: shape={_elevation_data.shape}")


def load_road_network():
    """Load road network GeoJSON and build a NetworkX graph."""
    global _road_gdf, _road_graph, _road_node_coords, _road_node_ids, _road_kdtree
    if _road_graph is not None:
        return
    
    path = _get_data_path("jaringan_jalan_banjarnegara.geojson")
    _road_gdf = gpd.read_file(path)
    print(f"[GIS Loader] Road GeoJSON loaded: {len(_road_gdf)} segments")
    
    # We must have the slope data to compute edge penalty weights
    if _slope_data is None:
        load_slope_raster()
    
    # Build a graph from line segments
    _road_graph = nx.Graph()
    node_id_counter = 0
    coord_to_node = {}  # map (lon, lat) tuple -> node_id
    
    for idx, row in _road_gdf.iterrows():
        geom = row.geometry
        if geom is None:
            continue
        
        # Handle both LineString and MultiLineString
        lines = []
        if geom.geom_type == 'LineString':
            lines = [geom]
        elif geom.geom_type == 'MultiLineString':
            lines = list(geom.geoms)
        
        for line in lines:
            coords = list(line.coords)
            for i in range(len(coords) - 1):
                # Each coordinate is (lon, lat)
                c1 = (round(coords[i][0], 6), round(coords[i][1], 6))
                c2 = (round(coords[i+1][0], 6), round(coords[i+1][1], 6))
                
                if c1 not in coord_to_node:
                    coord_to_node[c1] = node_id_counter
                    node_id_counter += 1
                if c2 not in coord_to_node:
                    coord_to_node[c2] = node_id_counter
                    node_id_counter += 1
                
                n1 = coord_to_node[c1]
                n2 = coord_to_node[c2]
                
                # Default edge weight = distance in degrees (approximate)
                seg = LineString([coords[i], coords[i+1]])
                length_weight = seg.length  # in degrees, but consistent for Dijkstra
                
                # Calculate penalty weight based on slope
                penalty_weight = length_weight
                
                # Sample the raster at the midpoint of the segment
                mid_lon = (coords[i][0] + coords[i+1][0]) / 2.0
                mid_lat = (coords[i][1] + coords[i+1][1]) / 2.0
                
                try:
                    row, col = rasterio.transform.rowcol(_slope_transform, mid_lon, mid_lat)
                    if 0 <= row < _slope_data.shape[0] and 0 <= col < _slope_data.shape[1]:
                        slope_val = _slope_data[row, col]
                        
                        # Apply penalty based on slope steepness (in degrees)
                        # We use 10 and 15 degrees as thresholds based on the plan
                        if slope_val >= 15.0:
                            penalty_weight = length_weight * 100.0  # Extreme penalty for dangerous steep roads
                        elif slope_val >= 10.0:
                            penalty_weight = length_weight * 5.0    # Moderate penalty
                except Exception:
                    pass # Keep default if sampling fails
                
                _road_graph.add_node(n1, x=c1[0], y=c1[1])
                _road_graph.add_node(n2, x=c2[0], y=c2[1])
                # Store both the actual length and the pathfinding penalty weight
                _road_graph.add_edge(n1, n2, weight=length_weight, penalty_weight=penalty_weight)
    
    # Build KDTree for fast nearest-node lookup
    _road_node_ids = list(_road_graph.nodes())
    _road_node_coords = np.array([(
        _road_graph.nodes[n]['x'],
        _road_graph.nodes[n]['y']
    ) for n in _road_node_ids])
    _road_kdtree = cKDTree(_road_node_coords)
    
    print(f"[GIS Loader] Road graph built: {_road_graph.number_of_nodes()} nodes, {_road_graph.number_of_edges()} edges")


def load_boundary():
    """Load administrative boundary polygon."""
    global _boundary_gdf
    if _boundary_gdf is not None:
        return
    
    path = _get_data_path("batas_banjarnegara.geojson")
    _boundary_gdf = gpd.read_file(path)
    print(f"[GIS Loader] Boundary loaded: {len(_boundary_gdf)} polygon(s)")


def load_all():
    """Load all GIS data at once (call during server startup)."""
    print("[GIS Loader] Loading all GIS datasets...")
    load_slope_raster()
    load_elevation_raster()
    load_road_network()
    load_boundary()
    print("[GIS Loader] All datasets loaded successfully!")


# --- Public accessor functions ---

def get_slope_at_point(lat: float, lon: float) -> float:
    """Get slope value (degrees) at a given lat/lon coordinate."""
    if _slope_data is None:
        load_slope_raster()
    row, col = rasterio.transform.rowcol(_slope_transform, lon, lat)
    if 0 <= row < _slope_data.shape[0] and 0 <= col < _slope_data.shape[1]:
        val = float(_slope_data[row, col])
        # Handle nodata
        if val < 0 or np.isnan(val):
            return -1.0
        return val
    return -1.0  # Out of bounds


def get_elevation_at_point(lat: float, lon: float) -> float:
    """Get elevation value (meters) at a given lat/lon coordinate."""
    if _elevation_data is None:
        load_elevation_raster()
    row, col = rasterio.transform.rowcol(_elevation_transform, lon, lat)
    if 0 <= row < _elevation_data.shape[0] and 0 <= col < _elevation_data.shape[1]:
        val = float(_elevation_data[row, col])
        if np.isnan(val):
            return -1.0
        return val
    return -1.0


def get_slope_patch(lat: float, lon: float, radius_pixels: int = 100):
    """
    Get a rectangular patch of slope data around a point.
    Returns: (slope_patch_array, row_offset, col_offset)
    """
    if _slope_data is None:
        load_slope_raster()
    
    center_row, center_col = rasterio.transform.rowcol(_slope_transform, lon, lat)
    
    r_min = max(0, center_row - radius_pixels)
    r_max = min(_slope_data.shape[0], center_row + radius_pixels)
    c_min = max(0, center_col - radius_pixels)
    c_max = min(_slope_data.shape[1], center_col + radius_pixels)
    
    patch = _slope_data[r_min:r_max, c_min:c_max]
    return patch, r_min, c_min


def pixel_to_lonlat(row: int, col: int):
    """Convert raster pixel row/col to lon/lat using the slope transform."""
    if _slope_transform is None:
        load_slope_raster()
    lon, lat = rasterio.transform.xy(_slope_transform, row, col)
    return lon, lat  # Note: rasterio.transform.xy returns (x, y) = (lon, lat)


def find_nearest_road_node(lat: float, lon: float):
    """Find the nearest road network node to a given lat/lon. Returns (node_id, distance)."""
    if _road_kdtree is None:
        load_road_network()
    
    dist, idx = _road_kdtree.query([lon, lat])
    node_id = _road_node_ids[idx]
    return node_id, dist


def get_road_graph():
    """Get the road network graph."""
    if _road_graph is None:
        load_road_network()
    return _road_graph


def get_slope_data():
    """Get raw slope data array."""
    if _slope_data is None:
        load_slope_raster()
    return _slope_data


def get_slope_transform():
    """Get slope raster transform."""
    if _slope_transform is None:
        load_slope_raster()
    return _slope_transform
