const express = require('express');
const cors = require('cors');
require('dotenv').config();

const testCallRouter = require('./routes/testCall');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Log incoming request paths
app.use((req, res, next) => {
  console.log(`[Server]: Incoming ${req.method} request to ${req.originalUrl}`);
  next();
});

// Mount routes
app.use('/api/test-call', testCallRouter);

// Root route for server verification
app.get('/', (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "AuditAI Screening Test Call Scoring API is running. Send POST requests to /api/test-call"
  });
});

// Catch-all route handler for 404s
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Start the server
app.listen(PORT, () => {
  console.log(`[Server]: AuditAI call-scoring server running on port http://localhost:${PORT}`);
  console.log(`[Server]: API Endpoint: http://localhost:${PORT}/api/test-call`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('[Server Unhandled Rejection]:', err);
});
