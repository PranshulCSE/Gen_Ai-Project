require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const errorHandler = require('./middleware/errorHandler');
const { getJwtSecret } = require('./utils/authToken');

const app = express();
let server;
let isShuttingDown = false;
const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS ||
        (process.env.NODE_ENV === 'production'
            ? ''
            : 'http://localhost:5173,http://127.0.0.1:5173'))
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
);

app.use(
    cors({
        origin(origin, callback) {
            callback(null, !origin || allowedOrigins.has(origin));
        },
    })
);
app.use(express.json({ limit: '32kb' }));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
});

app.use('/api', apiLimiter);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

async function start() {
    getJwtSecret();
    await connectDB();

    const port = process.env.PORT || 3000;
    server = app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
}

async function shutdown(signal) {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;
    console.log(`Received ${signal}. Shutting down gracefully...`);

    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }

    await mongoose.connection.close(false);
    process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});

module.exports = app;