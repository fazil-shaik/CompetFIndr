import { RateLimiterRedis } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';
export declare const createRateLimiter: (limiter: RateLimiterRedis) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const analysisRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const authRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const apiRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=rateLimiter.d.ts.map