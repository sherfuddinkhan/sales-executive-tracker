// App.jsx
import React, { useState, useEffect } from 'react';
import { LoadScript } from '@react-google-maps/api';
import SalesRouteTracker from './SalesRouteTracker';

const GOOGLE_MAPS_API_KEY = "AIzaSyBKD0uR6nWAMmsi4WPwAyEwTMLkLipaRec";

function App() {
  const [selectedSalesPerson, setSelectedSalesPerson] = useState('');
  const [salesPersons, setSalesPersons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch sales persons once on mount
  useEffect(() => {
    fetch('http://localhost:5000/api/salespersons')
      .then(res => res.json())
      .then(data => {
        setSalesPersons(data);
        // Auto-select first person if available
        if (data && data.length > 0) {
          setSelectedSalesPerson(data[0].sales_person_id);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading sales persons:', err);
        setLoading(false);
      });
  }, []);

  // Full-screen loading state (same style as your original)
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          fontSize: '20px',
          color: '#4285f4',
          background: '#f8f9fa'
        }}
      >
        <div className="spinner" style={{ fontSize: '40px', marginBottom: '20px' }}>
          🔄
        </div>
        <p>Connecting to SalesTrackerDB...</p>
      </div>
    );
  }

  return (
    <div
      className="App"
      style={{
        padding: '20px',
        maxWidth: '1400px',
        margin: '0 auto',
        fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
      }}
    >
      {/* Header */}
      <header
        style={{
          textAlign: 'center',
          marginBottom: '30px',
          background: 'linear-gradient(135deg, #1a73e8 0%, #34a853 100%)',
          color: 'white',
          padding: '30px',
          borderRadius: '15px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}
      >
        <h1 style={{ margin: 0 }}>🚗 Sales Executive Tracker</h1>
        <p style={{ fontSize: '18px', opacity: 0.9, marginTop: '10px' }}>
          Real-time Bezier route tracking for Sales Team
        </p>
      </header>

      {/* Sales Person Selector */}
      <div
        style={{
          marginBottom: '25px',
          padding: '20px',
          background: '#ffffff',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          display: 'flex',
          alignItems: 'center',
          border: '1px solid #eee'
        }}
      >
        <label
          style={{
            fontWeight: 'bold',
            marginRight: '15px',
            color: '#555',
            fontSize: '16px'
          }}
        >
          Select Sales Executive:
        </label>

        {salesPersons.length > 0 ? (
          <select
            value={selectedSalesPerson}
            onChange={(e) => setSelectedSalesPerson(e.target.value)}
            style={{
              padding: '10px 15px',
              fontSize: '16px',
              border: '2px solid #4285f4',
              borderRadius: '8px',
              background: 'white',
              cursor: 'pointer',
              minWidth: '250px',
              flex: 1,
              maxWidth: '400px'
            }}
          >
            {salesPersons.map(person => (
              <option key={person.sales_person_id} value={person.sales_person_id}>
                {person.name} ({person.sales_person_id})
              </option>
            ))}
          </select>
        ) : (
          <span style={{ color: 'red', fontWeight: 'bold' }}>
            ⚠️ No sales executives found in database.
          </span>
        )}
      </div>

      {/* Map Container */}
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <div
          style={{
            borderRadius: '15px',
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            background: 'white',
            border: '1px solid #ddd'
          }}
        >
          {selectedSalesPerson ? (
            <SalesRouteTracker
              key={selectedSalesPerson}
              salesPersonId={selectedSalesPerson}
            />
          ) : (
            <div
              style={{
                padding: '100px',
                textAlign: 'center',
                color: '#666',
                fontSize: '18px'
              }}
            >
              Please select an executive to view the route.
            </div>
          )}
        </div>
      </LoadScript>

      {/* Footer */}
      <footer
        style={{
          textAlign: 'center',
          marginTop: '25px',
          padding: '20px',
          background: '#f1f3f4',
          borderRadius: '10px',
          color: '#5f6368'
        }}
      >
        <p style={{ margin: '5px 0' }}>
          Status: <strong>Connected to MSSQL</strong> | Port: <strong>5000</strong>
        </p>
        <p style={{ fontSize: '13px', opacity: 0.7 }}>
          Tracking Data for {new Date().toDateString()}
        </p>
      </footer>
    </div>
  );
}

export default App;