import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

// Custom Icons
const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const orangeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;


function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    const container = map.getContainer();
    if (container) resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [map]);
  return null;
}

const ManualLocationPin = ({ setUserLocation, gpsStatus }) => {
  useMapEvents({
    click(e) {
      // Only allow manual map clicking if auto-GPS failed or timed out
      if (gpsStatus === 'error') {
        setUserLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
};

const MapComponent = ({ userLocation, setUserLocation, activeSafeZone, routeGeometry, reports, isHighContrast, gpsStatus }) => {
  // Default position: Banjarnegara center
  const banjarnegaraCenter = [-7.399, 109.699];


  const tileLayerProps = isHighContrast 
    ? {
        url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      }
    : {
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      };

  return (
    <div className={`h-full w-full ${isHighContrast ? 'bg-gray-900' : ''}`}>
      <MapContainer 
        center={banjarnegaraCenter} 
        zoom={13} 
        className="h-full w-full"
      >
        <TileLayer {...tileLayerProps} />
        <MapResizer />
        <ManualLocationPin setUserLocation={setUserLocation} gpsStatus={gpsStatus} />

        {/* User Location Marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={redIcon}>
            <Popup>
              <div className="font-bold">Lokasi Anda</div>
              <p className="text-xs">Titik ini digunakan sebagai acuan rute evakuasi.</p>
            </Popup>
          </Marker>
        )}

        {/* Single Dynamic Escape Zone Marker */}
        {activeSafeZone && (
          <Marker 
            position={[activeSafeZone.latitude, activeSafeZone.longitude]} 
            icon={greenIcon}
          >
            <Popup>
              <div className="font-bold text-green-700">Titik Evakuasi Terdekat</div>
              <p className="text-xs italic mt-1">{activeSafeZone.safety_reason}</p>
            </Popup>
          </Marker>
        )}

        {/* Hazard Reports Markers */}
        {reports.map((report) => (
          <Marker 
            key={report.id} 
            position={[report.latitude, report.longitude]} 
            icon={orangeIcon}
          >
            <Popup>
              <div className="font-bold text-orange-600">{report.report_type}</div>
              <p className="text-xs">{report.description}</p>
              <p className="text-[10px] text-gray-400 mt-1">
                Dilaporkan: {new Date(report.created_at).toLocaleString()}
              </p>
            </Popup>
          </Marker>
        ))}

        {/* Layer 1: Outline/Glow for Evacuation Route */}
        {routeGeometry && (
          <Polyline 
            positions={routeGeometry.coordinates.map(c => [c[1], c[0]])} 
            color={isHighContrast ? "#ffffff" : "#1e3a8a"} // White outline for HC, dark blue for normal
            weight={isHighContrast ? 12 : 10}
            opacity={0.7}
            lineJoin="round"
            lineCap="round"
          />
        )}
        
        {/* Layer 2: Core Evacuation Route Polyline (Jalur Biru Lari/Motor) */}
        {routeGeometry && (
          <Polyline 
            positions={routeGeometry.coordinates.map(c => [c[1], c[0]])} 
            color={isHighContrast ? "#eab308" : "#3b82f6"} // Yellow vs Vibrant Blue
            weight={isHighContrast ? 8 : 6}
            opacity={1.0}
            lineJoin="round"
            lineCap="round"
            dashArray={isHighContrast ? undefined : "1, 12"} // Adding dashes for a 'running path' look, optional but distinct!
          >
            <Popup>
              <div className={`font-bold ${isHighContrast ? 'text-yellow-600' : 'text-blue-700'}`}>Rute Evakuasi Teraman</div>
            </Popup>
          </Polyline>
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
