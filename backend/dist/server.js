"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const config_1 = require("./config");
const database_1 = require("./config/database");
const auth_1 = __importDefault(require("./routes/auth"));
const analysis_1 = __importDefault(require("./routes/analysis"));
const reports_1 = __importDefault(require("./routes/reports"));
const profile_1 = __importDefault(require("./routes/profile"));
const socialMedia_1 = __importDefault(require("./routes/socialMedia"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: config_1.config.corsOrigin,
    credentials: true
}));
app.use((0, morgan_1.default)('combined'));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.get('/health', async (req, res) => {
    try {
        await database_1.pool.query('SELECT 1');
        let redisStatus = 'disconnected';
        try {
            await database_1.redisClient.ping();
            redisStatus = 'connected';
        }
        catch (redisError) {
            redisStatus = 'disconnected';
        }
        res.json({
            status: 'OK',
            timestamp: new Date().toISOString(),
            database: 'connected',
            redis: redisStatus
        });
    }
    catch (error) {
        res.status(503).json({
            status: 'ERROR',
            timestamp: new Date().toISOString(),
            error: 'Service unavailable'
        });
    }
});
app.use('/api/auth', auth_1.default);
app.use('/api/analysis', analysis_1.default);
app.use('/api/reports', reports_1.default);
app.use('/api/profile', profile_1.default);
app.use('/api/social-media', socialMedia_1.default);
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error' });
});
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
const startServer = async () => {
    try {
        await (0, database_1.initializeDatabase)();
        app.listen(config_1.config.port, () => {
            console.log(`Server running on port ${config_1.config.port}`);
            console.log(`Environment: ${config_1.config.nodeEnv}`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map