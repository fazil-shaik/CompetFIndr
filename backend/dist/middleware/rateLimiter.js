"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRateLimit = exports.authRateLimit = exports.analysisRateLimit = exports.createRateLimiter = void 0;
const rate_limiter_flexible_1 = require("rate-limiter-flexible");
const database_1 = require("../config/database");
const analysisLimiter = new rate_limiter_flexible_1.RateLimiterRedis({
    storeClient: database_1.redisClient,
    keyPrefix: 'analysis_limit',
    points: 5,
    duration: 3600,
});
const authLimiter = new rate_limiter_flexible_1.RateLimiterRedis({
    storeClient: database_1.redisClient,
    keyPrefix: 'auth_limit',
    points: 10,
    duration: 900,
});
const apiLimiter = new rate_limiter_flexible_1.RateLimiterRedis({
    storeClient: database_1.redisClient,
    keyPrefix: 'api_limit',
    points: 100,
    duration: 3600,
});
const createRateLimiter = (limiter) => {
    return async (req, res, next) => {
        try {
            const key = req.ip || 'unknown';
            await limiter.consume(key);
            next();
        }
        catch (rejRes) {
            const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
            res.set('Retry-After', String(secs));
            res.status(429).json({
                error: 'Too many requests',
                retryAfter: secs
            });
        }
    };
};
exports.createRateLimiter = createRateLimiter;
exports.analysisRateLimit = (0, exports.createRateLimiter)(analysisLimiter);
exports.authRateLimit = (0, exports.createRateLimiter)(authLimiter);
exports.apiRateLimit = (0, exports.createRateLimiter)(apiLimiter);
//# sourceMappingURL=rateLimiter.js.map