"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const authService_1 = require("../services/authService");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const registerSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required()
});
const loginSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().required()
});
router.post('/register', async (req, res) => {
    try {
        console.log('Register request received:', req.body);
        const { error, value } = registerSchema.validate(req.body);
        if (error) {
            console.log('Validation error:', error.details[0].message);
            return res.status(400).json({ error: error.details[0].message });
        }
        const { email, password } = value;
        console.log('Attempting to register user:', email);
        const result = await authService_1.AuthService.register(email, password);
        console.log('Registration successful for:', email);
        return res.status(201).json(result);
    }
    catch (error) {
        console.error('Registration error:', error);
        if (error.message === 'User already exists') {
            return res.status(409).json({ error: error.message });
        }
        return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});
router.post('/login', async (req, res) => {
    try {
        console.log('Login request received:', req.body);
        const { error, value } = loginSchema.validate(req.body);
        if (error) {
            console.log('Validation error:', error.details[0].message);
            return res.status(400).json({ error: error.details[0].message });
        }
        const { email, password } = value;
        console.log('Attempting to login user:', email);
        const result = await authService_1.AuthService.login(email, password);
        console.log('Login successful for:', email);
        return res.json(result);
    }
    catch (error) {
        console.error('Login error:', error);
        if (error.message === 'Invalid credentials') {
            return res.status(401).json({ error: error.message });
        }
        return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});
router.get('/me', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'User not authenticated' });
        }
        const user = await authService_1.AuthService.getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.json({ user });
    }
    catch (error) {
        return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map