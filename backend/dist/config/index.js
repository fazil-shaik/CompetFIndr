"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: process.env.PORT || 3001,
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    serpApiKey: process.env.SERP_API_KEY || '',
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    database: {
        url: process.env.DATABASE_URL
    },
    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379'
    }
};
//# sourceMappingURL=index.js.map