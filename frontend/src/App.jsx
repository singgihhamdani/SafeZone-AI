import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import MapComponent from './components/MapComponent';

const API_BASE = 'http://192.168.1.6:8000/api';

const HARDCODED_SAFE_ZONES = [
  { id: 'offline-sz-1', name: 'Alun-Alun Banjarnegara', lat: -7.3995, lng: 109.6995 },
  { id: 'offline-sz-2', name: 'RSUD Hj. Anna Lasmanah', lat: -7.3980, lng: 109.6950 }
];

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const l1 = lat1 * Math.PI / 180;
  const l2 = lat2 * Math.PI / 180;
  const y = Math.sin(dLon) * Math.cos(l2);
  const x = Math.cos(l1) * Math.sin(l2) - Math.sin(l1) * Math.cos(l2) * Math.cos(dLon);
  let brng = Math.atan2(y, x) * 180 / Math.PI;
  return (brng + 360) % 360;
};

const getCompassDirection = (bearing) => {
  const dirs = ["Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"];
  return dirs[Math.round(bearing / 45) % 8];
};

function App() {
  const [userLocation, setUserLocation] = useState(null);
  const [riskLevel, setRiskLevel] = useState('Sedang'); // Mock initial risk
  const [emergencySummary, setEmergencySummary] = useState('');
  
  // Single dynamic safe zone generated on-the-fly when routing
  const [activeSafeZone, setActiveSafeZone] = useState(null);
  const [routeGeometry, setRouteGeometry] = useState(null);
  
  const [reports, setReports] = useState([]);
  
  // Auto-GPS State
  const [gpsStatus, setGpsStatus] = useState('mencari'); // 'mencari', 'ditemukan', 'error'
  
  // Accessibility States
  const [isHighContrast, setIsHighContrast] = useState(false);

  // Text-to-Speech Utility
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop playing currently spoken text
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID'; // Indonesian
      utterance.rate = 0.9; // Slightly slower for clarity during panic
      window.speechSynthesis.speak(utterance);
    }
  };

  // Fetch past hazard reports
  const fetchReports = async () => {
    try {
      const res = await axios.get(`${API_BASE}/reports`);
      setReports(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // HTML5 Auto-GPS Geolocation Effect
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('error');
      console.error('Geolocation is not supported by this browser.');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setGpsStatus('ditemukan');
      },
      (error) => {
        console.error('Error obtaining location', error);
        setGpsStatus('error');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // When location changes, fetch emergency summary (but wait for button click to get route)
  useEffect(() => {
    if (!userLocation) return;

    // Reset old route and destination active zone
    setRouteGeometry(null);
    setActiveSafeZone(null);

    // Mock risk assessment based on dummy threshold for Banjarnegara area
    const calculatedRisk = userLocation.lat < -7.40 ? 'Tinggi' : 'Sedang';
    setRiskLevel(calculatedRisk);

    const fetchData = async () => {
      try {
        // Fetch AI Summary based on purely location context
        const aiRes = await axios.get(`${API_BASE}/emergency-summary`, {
          params: {
            latitude: userLocation.lat,
            longitude: userLocation.lng,
            current_risk_level: calculatedRisk
          }
        });
        setEmergencySummary(aiRes.data.summary);

      } catch (error) {
        console.error("Error fetching data:", error);
        setEmergencySummary("Gagal terhubung ke server SafeZone AI.");
      }
    };
    
    fetchData();
  }, [userLocation]);

  const handleGetRoute = async () => {
    if (!userLocation) return;
    
    try {
      const routeRes = await axios.get(`${API_BASE}/evacuation-route`, {
        params: {
          origin_lat: userLocation.lat,
          origin_lng: userLocation.lng
        }
      });
      
      if (routeRes.data.status.includes('success')) {
        setRouteGeometry(routeRes.data.route_geometry);
        
        // Define the single green marker destination from the routing output
        setActiveSafeZone({
            id: routeRes.data.destination_id,
            latitude: routeRes.data.destination_lat,
            longitude: routeRes.data.destination_lng,
            safety_reason: routeRes.data.safety_reason
        });
        
        const tbtInstructions = routeRes.data.turn_by_turn_instructions || "Ikuti jalur biru di peta.";
        const alertMsg = `Arah pelarian ditemukan! Jarak evakuasi mandiri: ${routeRes.data.distance_km} kilometer. Estimasi waktu: ${routeRes.data.estimated_time_minutes} menit. Instruksi navigasi: ${tbtInstructions}`;
        
        speakText(alertMsg);
        alert(alertMsg);
      }
    } catch (error) {
      console.error("Error fetching route:", error);
      
      // OFFLINE COMPASS FALLBACK
      let nearestZone = null;
      let minDistance = Infinity;
      HARDCODED_SAFE_ZONES.forEach(zone => {
        const d = calculateDistance(userLocation.lat, userLocation.lng, zone.lat, zone.lng);
        if (d < minDistance) {
          minDistance = d;
          nearestZone = zone;
        }
      });
      
      if (nearestZone) {
        const bearing = calculateBearing(userLocation.lat, userLocation.lng, nearestZone.lat, nearestZone.lng);
        const direction = getCompassDirection(bearing);
        
        const distStr = minDistance < 1 ? `${Math.round(minDistance * 1000)} meter` : `${minDistance.toFixed(1)} kilometer`;
        const fallbackMsg = `Koneksi server terputus! Mengaktifkan Mode Luring darurat. Berlarilah lurus ke arah ${direction} sejauh ${distStr} menuju ${nearestZone.name}.`;
        
        setActiveSafeZone({
            id: nearestZone.id,
            latitude: nearestZone.lat,
            longitude: nearestZone.lng,
            safety_reason: "Titik Aman Statis (Mode Navigasi Kompas Luring)"
        });
        
        setRouteGeometry({
          type: "LineString",
          coordinates: [
            [userLocation.lng, userLocation.lat],
            [nearestZone.lng, nearestZone.lat]
          ]
        });
        
        speakText(fallbackMsg);
        alert(fallbackMsg);
      } else {
        alert("Gagal menghitung arah rute evakuasi.");
      }
    }
  };

  const handleSubmitReport = async (reportData) => {
    try {
      await axios.post(`${API_BASE}/report-hazard`, reportData);
      alert('Laporan bahaya berhasil dikirim!');
      fetchReports(); // Refresh the list of reports
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Gagal mengirim laporan.");
    }
  };

  return (
    <div className={`flex flex-col-reverse md:flex-row h-screen w-screen overflow-hidden ${isHighContrast ? 'bg-black text-white' : 'bg-gray-100'}`}>
      <Sidebar 
        userLocation={userLocation}
        riskLevel={riskLevel}
        emergencySummary={emergencySummary}
        onGetRoute={handleGetRoute}
        onSubmitReport={handleSubmitReport}
        isHighContrast={isHighContrast}
        setIsHighContrast={setIsHighContrast}
        speakText={speakText}
        gpsStatus={gpsStatus}
      />
      
      <main className="flex-1 relative">
        <MapComponent 
          userLocation={userLocation}
          setUserLocation={setUserLocation}
          activeSafeZone={activeSafeZone}
          routeGeometry={routeGeometry}
          reports={reports}
          isHighContrast={isHighContrast}
          gpsStatus={gpsStatus}
        />
      </main>
    </div>
  );
}

export default App;
