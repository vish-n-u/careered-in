require('dotenv').config();
const express = require('express');
const cors = require('cors');
const logger = require('morgan');

const authRouter = require('./routes/auth');
const childrenRouter = require('./routes/children');
const assessmentRouter = require('./routes/assessment');

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(logger('dev'));
app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/children', childrenRouter);
app.use('/api/assessment', assessmentRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

module.exports = app;
