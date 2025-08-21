"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const config_1 = require("../config");
class AuthService {
    static async register(email, password) {
        try {
            const existingUser = await database_1.pool.query('SELECT id FROM users WHERE email = $1', [email]);
            if (existingUser.rows.length > 0) {
                throw new Error('User already exists');
            }
            const saltRounds = 10;
            const hashedPassword = await bcryptjs_1.default.hash(password, saltRounds);
            const result = await database_1.pool.query('INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, subscription, created_at', [email, hashedPassword]);
            const user = result.rows[0];
            const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email }, config_1.config.jwtSecret, { expiresIn: '7d' });
            return {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    subscription: user.subscription,
                    createdAt: user.created_at
                }
            };
        }
        catch (error) {
            throw error;
        }
    }
    static async login(email, password) {
        try {
            const result = await database_1.pool.query('SELECT id, email, password, subscription, created_at FROM users WHERE email = $1', [email]);
            if (result.rows.length === 0) {
                throw new Error('Invalid credentials');
            }
            const user = result.rows[0];
            const isValidPassword = await bcryptjs_1.default.compare(password, user.password);
            if (!isValidPassword) {
                throw new Error('Invalid credentials');
            }
            const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email }, config_1.config.jwtSecret, { expiresIn: '7d' });
            return {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    subscription: user.subscription,
                    createdAt: user.created_at
                }
            };
        }
        catch (error) {
            throw error;
        }
    }
    static async getUserById(id) {
        try {
            const result = await database_1.pool.query('SELECT id, email, subscription, created_at FROM users WHERE id = $1', [id]);
            if (result.rows.length === 0) {
                return null;
            }
            return result.rows[0];
        }
        catch (error) {
            throw error;
        }
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=authService.js.map