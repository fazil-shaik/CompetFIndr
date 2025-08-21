import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database';
import { config } from '../config';
import { User, AuthRequest, AuthResponse } from '../types';

export class AuthService {
  static async register(email: string, password: string): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existingUser.rows.length > 0) {
        throw new Error('User already exists');
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const result = await pool.query(
        'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, subscription, created_at',
        [email, hashedPassword]
      );

      const user = result.rows[0];
      const token = jwt.sign(
        { id: user.id, email: user.email },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          subscription: user.subscription,
          createdAt: user.created_at
        }
      };
    } catch (error) {
      throw error;
    }
  }

  static async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Find user
      const result = await pool.query(
        'SELECT id, email, password, subscription, created_at FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        throw new Error('Invalid credentials');
      }

      const user = result.rows[0];

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          subscription: user.subscription,
          createdAt: user.created_at
        }
      };
    } catch (error) {
      throw error;
    }
  }

  static async getUserById(id: string): Promise<User | null> {
    try {
      const result = await pool.query(
        'SELECT id, email, subscription, created_at FROM users WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}