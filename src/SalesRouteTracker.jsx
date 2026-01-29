import React, { useEffect, useMemo, useState } from 'react';
import { GoogleMap, Marker, Polyline } from '@react-google-maps/api';

// ────────────────────────────────────────────────
//   Constants & Helper Functions
// ────────────────────────────────────────────────
const containerStyle = {
  width: '100%',
  height: '600px'
};

const defaultCenter = {
  lat: 16.51,
  lng: 80.65
};

const createBezierCurve = (points, segments = 60) => {
  if (points.length < 2) return [];
  const curvePath = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const control = {
      lat: (start.lat + end.lat) / 2 + 0.006,
      lng: (start.lng + end.lng) / 2 - 0.006
    };
    for (let t = 0; t <= 1; t += 1 / segments) {
      const lat = (1 - t) * (1 - t) * start.lat + 2 * (1 - t) * t * control.lat + t * t * end.lat;
      const lng = (1 - t) * (1 - t) * start.lng + 2 * (1 - t) * t * control.lng + t * t * end.lng;
      curvePath.push({ lat, lng });
    }
  }
  return curvePath;
};

// ────────────────────────────────────────────────
//   Main Component
// ────────────────────────────────────────────────
const SalesRouteTracker = ({ salesPersonId }) => {
  const [markers, setMarkers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setMarkers([]); // Clear immediately

    fetch(`http://localhost:5000/api/locations/${salesPersonId}`)
      .then(res => {
        if (!res.ok) throw new Error("Sync failed");
        return res.json();
      })
      .then(data => {
        if (!active) return;
        const waypoints = data.waypoints || [];
        const formatted = waypoints.map((loc, index) => ({
          position: { lat: parseFloat(loc.lat), lng: parseFloat(loc.lng) },
          label: { text: `${index + 1}`, color: 'white', fontWeight: 'bold' },
          title: `${loc.type?.toUpperCase()} - ${loc.address || ''}`,
          type: loc.type
        }));
        setMarkers(formatted);
      })
      .catch(err => {
        if (active) {
          console.error('Fetch Error:', err);
          setMarkers([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [salesPersonId]);

  // Standard Path
  const straightPath = useMemo(() => markers.map(m => m.position), [markers]);

  // Curved (Bezier) Path
  const curvedPath = useMemo(() => createBezierCurve(markers.map(m => m.position)), [markers]);

  if (loading) {
    return (
      <div style={{
        height: '600px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f0f0f0'
      }}>
        <h3 style={{ color: '#1a73e8' }}>
          🔄 Syncing Route for {salesPersonId}...
        </h3>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={markers.length > 0 ? markers[0].position : defaultCenter}
      zoom={14}
    >
      {markers.map((marker, idx) => (
        <Marker
          key={`${salesPersonId}-mark-${idx}`}
          position={marker.position}
          label={marker.label}
          title={marker.title}
        />
      ))}

      {markers.length > 1 && (
        <>
          {/* Thin background straight line */}
          <Polyline
            path={straightPath}
            options={{
              strokeColor: '#bdc3c7',
              strokeOpacity: 0.4,
              strokeWeight: 7
            }}
          />

          {/* Thick primary Bezier curve */}
          <Polyline
            path={curvedPath}
            options={{
              strokeColor: '#1a73e8',
              strokeOpacity: 1.0,
              strokeWeight: 8,
              lineCap: 'round',
              lineJoin: 'round'
            }}
          />
        </>
      )}
    </GoogleMap>
  );
};

export default SalesRouteTracker;