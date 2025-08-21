import { RateLimiterRedis } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';
import { redisClient } from '../config/database';

// Rate limiter for analysis requests
const analysisLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'analysis_limit',
  points: 5, // Number of requests
  duration: 3600, // Per hour
});

// Rate limiter for auth requests
const authLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'auth_limit',
  points: 10, // Number of requests
  duration: 900, // Per 15 minutes
});

// Rate limiter for general API requests
const apiLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'api_limit',
  points: 100, // Number of requests
  duration: 3600, // Per hour
});

export const createRateLimiter = (limiter: RateLimiterRedis) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = req.ip || 'unknown';
      await limiter.consume(key);
      next();
    } catch (rejRes: any) {
      const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
      res.set('Retry-After', String(secs));
      res.status(429).json({
        error: 'Too many requests',
        retryAfter: secs
      });
    }
  };
};

export const analysisRateLimit = createRateLimiter(analysisLimiter);
export const authRateLimit = createRateLimiter(authLimiter);
export const apiRateLimit = createRateLimiter(apiLimiter);