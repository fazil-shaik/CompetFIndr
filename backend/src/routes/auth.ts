import { Router, Request, Response } from 'express';
import Joi from 'joi';
import { AuthService } from '../services/authService';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Register
router.post('/register', async (req: Request, res: Response): Promise<Response> => {
  try {
    console.log('Register request received:', req.body);

    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      console.log('Validation error:', error.details[0].message);
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;
    console.log('Attempting to register user:', email);

    const result = await AuthService.register(email, password);
    console.log('Registration successful for:', email);

    return res.status(201).json(result);
  } catch (error: any) {
    console.error('Registration error:', error);
    if (error.message === 'User already exists') {
      return res.status(409).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Login
router.post('/login', async (req: Request, res: Response): Promise<Response> => {
  try {
    console.log('Login request received:', req.body);

    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      console.log('Validation error:', error.details[0].message);
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;
    console.log('Attempting to login user:', email);

    const result = await AuthService.login(email, password);
    console.log('Login successful for:', email);

    return res.json(result);
  } catch (error: any) {
    console.error('Login error:', error);
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const user = await AuthService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (error: any) {
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

export default router;
