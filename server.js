const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Configuration
const dbConfig = {
  server: "DESKTOP-BUGKGO7",
  database: "SalesTrackerDB",
  user: "nodeuser",
  password: "Node@123",
  options: {
    encrypt: false, // Set to true if using Azure
    trustServerCertificate: true
  }
};

// Connection Pool Management
const poolPromise = new sql.ConnectionPool(dbConfig)
  .connect()
  .then(pool => {
    console.log("✅ Database Connected Successfully");
    return pool;
  })
  .catch(err => {
    console.error("❌ Database Connection Failed:", err.message);
    process.exit(1);
  });

// --- API ENDPOINTS ---

/**
 * GET: Fetch path waypoints for a specific salesperson
 */
app.get('/api/locations/:salesPersonId', async (req, res) => {
  try {
    const { salesPersonId } = req.params;
    const pool = await poolPromise;
    
    const result = await pool.request()
      .input('salesPersonId', sql.VarChar, salesPersonId)
      .query(`
        SELECT 
          CAST(latitude AS FLOAT) as lat, 
          CAST(longitude AS FLOAT) as lng, 
          address, 
          checkin_type as type, 
          timestamp 
        FROM SalesCheckins 
        WHERE sales_person_id = @salesPersonId 
        ORDER BY timestamp ASC
      `);

    // Ensure we always send back the structure the frontend expects
    res.json({
      success: true,
      salesPersonId,
      waypoints: result.recordset || [], // Return empty array if no rows found
      count: result.recordset.length
    });

  } catch (err) {
    console.error("API Error (Locations):", err.message);
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error", 
      error: err.message 
    });
  }
});

/**
 * GET: Fetch list of all salespersons for the dropdown
 */
app.get('/api/salespersons', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT DISTINCT sales_person_id, name 
      FROM SalesPersons 
      ORDER BY name ASC
    `);
    
    res.json(result.recordset);
  } catch (err) {
    console.error("API Error (SalesPersons):", err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔗 API Locations: http://localhost:${PORT}/api/locations/SP001`);
  console.log(`🔗 API Users: http://localhost:${PORT}/api/salespersons`);
});