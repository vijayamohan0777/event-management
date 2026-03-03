// server.js - College Event Management System - Backend Entry Point
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./src/routes/auth.routes');
const eventsRoutes = require('./src/routes/events.routes');
const registrationsRoutes = require('./src/routes/registrations.routes');
const ratingsRoutes = require('./src/routes/ratings.routes');
const { startScheduler } = require('./src/cron/scheduler');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://localhost:3000',
        'http://localhost:3001'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Request Logger ───────────────────────────────────────────────────────────
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/ratings', ratingsRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'College Event Management API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// ─── Default route ────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        message: '🎓 College Event Management API',
        endpoints: {
            health: 'GET /api/health',
            login: 'POST /api/auth/login',
            register: 'POST /api/auth/register',
            events: 'GET /api/events',
            addEvent: 'POST /api/events (admin)',
            deleteEvent: 'DELETE /api/events/:id (admin)',
            registerEvent: 'POST /api/registrations',
            myEvents: 'GET /api/registrations/my?email=<email>',
            submitRating: 'POST /api/ratings',
            getRatings: 'GET /api/ratings/:eventId'
        }
    });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log('\n' + '═'.repeat(55));
    console.log('  🎓 College Event Management System - Backend');
    console.log('═'.repeat(55));
    console.log(`  ✅ Server running on: http://localhost:${PORT}`);
    console.log(`  ✅ API base:          http://localhost:${PORT}/api`);
    console.log(`  ✅ Health check:      http://localhost:${PORT}/api/health`);
    console.log('═'.repeat(55));
    console.log(`\n  Default Credentials:`);
    console.log(`  👤 Admin:   admin@college.com  / password`);
    console.log(`  👤 Student: student@college.com / password`);
    console.log('\n');

    // Start scheduled cron jobs
    startScheduler();
});

module.exports = app;
