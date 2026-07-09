import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import 'dotenv/config';

const app = express();

app.use(cors({
  origin: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));

app.use(express.text({ type: '*/*' }));

// MySQL connection pool
const dbPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'telemetry_db',
  waitForConnections: true,
  connectionLimit: 20,
});

console.log('DB config:', {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
});

// Primary Telemetry Endpoint
app.post('/v1/telemetry/collect', async (req, res) => {
  try {
    let rawData = req.body;
    if (typeof rawData === 'string') {
      try {
        rawData = JSON.parse(rawData);
      } catch {
        return res.status(400).json({ status: 'rejected', error: 'Malformed payload data structural template.' });
      }
    }

    const { siteId, userId, sessionToken, events } = rawData;

    if (!events || !Array.isArray(events)) {
      return res.status(400).json({ status: 'rejected', error: 'Malformed payload data structural template.' });
    }

    if (!siteId || !userId || !sessionToken) {
      return res.status(400).json({ status: 'rejected', error: 'Missing required payload fields.' });
    }

    for (const event of events) {
      if (!event.actionType || !event.timestamp) {
        return res.status(400).json({ status: 'rejected', error: 'Malformed event data.' });
      }
    }

    const queryText = `
      INSERT INTO telemetry_events
        (site_id, user_id, session_token, action_type, metadata, intent, emotion, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // Simple batch: one query per event (for now)
    for (const event of events) {
      await dbPool.query(
        queryText,
        [
          siteId,
          userId,
          sessionToken,
          event.actionType,
          JSON.stringify(event.metadata || {}),
          event.intent,
          event.emotion,
          event.timestamp
        ]
      );
    }

    return res.status(202).json({ status: 'accepted' });
  } catch (err) {
    console.error('Data Processing Error Log:', err.message);
    return res.status(500).json({ error: 'Internal Server Processing Failure Context.' });
  }
});

// Admin Query KPI Presentation Layer Endpoint
app.get('/v1/telemetry/metrics', async (req, res) => {
  try {
    const [rows] = await dbPool.query(`
      SELECT
        emotion,
        COUNT(*) as frequency,
        CASE
          WHEN (SELECT COUNT(*) FROM telemetry_events) = 0 THEN 0
          ELSE ROUND(COUNT(*) / (SELECT COUNT(*) FROM telemetry_events) * 100, 2)
        END as percentage
      FROM telemetry_events
      GROUP BY emotion
      ORDER BY frequency DESC
      LIMIT 10;
    `);

    res.json({ metrics: rows });
  } catch (err) {
    console.error('Metrics query error:', err.message);
    res.status(500).json({ error: 'Failed to aggregate administrative report data views.' });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Telemetry Microservice Operational Active State on port ${port}.`);
});