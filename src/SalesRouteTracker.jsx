import React, { useEffect, useMemo, useState } from 'react';
import { GoogleMap, Marker, Polyline } from '@react-google-maps/api';

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────
const containerStyle = {
  width: '100%',
  height: '600px',
};

const defaultCenter = {
  lat: 16.51,
  lng: 80.65,
};

// ─────────────────────────────────────────────
// Bezier Curve Helper
// ─────────────────────────────────────────────
const createBezierCurve = (points, segments = 60) => {
  if (points.length < 2) return [];

  const path = [];

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];

    const control = {
      lat: (start.lat + end.lat) / 2 + 0.006,
      lng: (start.lng + end.lng) / 2 - 0.006,
    };

    for (let t = 0; t <= 1; t += 1 / segments) {
      const lat =
        (1 - t) * (1 - t) * start.lat +
        2 * (1 - t) * t * control.lat +
        t * t * end.lat;

      const lng =
        (1 - t) * (1 - t) * start.lng +
        2 * (1 - t) * t * control.lng +
        t * t * end.lng;

      path.push({ lat, lng });
    }
  }

  return path;
};

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
const SalesRouteTracker = ({ salesPersonId }) => {
  const [markers, setMarkers] = useState([]);
  const [loading, setLoading] = useState(true);

  // ─────────────────────────────────────────
  // Fetch Sales Route
  // ─────────────────────────────────────────
  useEffect(() => {
    let active = true;

    setLoading(true);
    setMarkers([]);

    fetch(`http://localhost:5000/api/locations/${salesPersonId}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch route');
        return res.json();
      })
      .then(data => {
        if (!active) return;

        const formatted = (data.waypoints || []).map((loc, index) => ({
          position: {
            lat: parseFloat(loc.lat),
            lng: parseFloat(loc.lng),
          },
          label: {
            text: `${index + 1}`,
            color: 'white',
            fontWeight: 'bold',
          },
          title: `${loc.type?.toUpperCase() || ''} ${loc.address || ''}`,
        }));

        setMarkers(formatted);
      })
      .catch(err => {
        console.error('Route fetch error:', err);
        if (active) setMarkers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [salesPersonId]);

  // ─────────────────────────────────────────
  // Paths
  // ─────────────────────────────────────────
  const straightPath = useMemo(
    () => markers.map(m => m.position),
    [markers]
  );

  const curvedPath = useMemo(
    () => createBezierCurve(markers.map(m => m.position)),
    [markers]
  );

  // ─────────────────────────────────────────
  // Arrow Symbol
  // ─────────────────────────────────────────
  const arrowSymbol = useMemo(() => ({
    path: window.google?.maps?.SymbolPath?.FORWARD_CLOSED_ARROW,
    scale: 3,
    strokeColor: '#1a73e8',
    strokeWeight: 2,
  }), []);

  // ─────────────────────────────────────────
  // Loading UI
  // ─────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          height: '600px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f7fa',
        }}
      >
        <h3 style={{ color: '#1a73e8' }}>
          🔄 Syncing route for {salesPersonId}...
        </h3>
      </div>
    );
  }

  // ─────────────────────────────────────────
  // Render Map
  // ─────────────────────────────────────────
  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={markers.length ? markers[0].position : defaultCenter}
      zoom={14}
    >
      {/* Markers */}
      {markers.map((marker, index) => (
        <Marker
          key={`marker-${index}`}
          position={marker.position}
          label={marker.label}
          title={marker.title}
        />
      ))}

      {markers.length > 1 && (
        <>
          {/* Light straight reference path */}
          <Polyline
            path={straightPath}
            options={{
              strokeColor: '#bdc3c7',
              strokeOpacity: 0.4,
              strokeWeight: 4,
            }}
          />

          {/* Curved path with arrows */}
          <Polyline
            path={curvedPath}
            options={{
              strokeColor: '#1a73e8',
              strokeOpacity: 1,
              strokeWeight: 2,
              lineCap: 'round',
              lineJoin: 'round',
              icons: [
                {
                  icon: arrowSymbol,
                  offset: '0%',
                  repeat: '80px',
                },
              ],
            }}
          />
        </>
      )}
    </GoogleMap>
  );
};

export default SalesRouteTracker;
