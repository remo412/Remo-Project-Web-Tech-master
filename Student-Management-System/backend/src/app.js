const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const studentRoutes = require('./routes/studentRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ message: 'Student Management API is running' });
});

app.use('/api/students', studentRoutes);

// Handle unknown routes with clear messaging.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Send consistent error responses back to the client.
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

module.exports = app;
