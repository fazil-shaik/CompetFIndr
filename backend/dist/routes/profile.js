"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const profileService_1 = require("../services/profileService");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const updateProfileSchema = joi_1.default.object({
    firstName: joi_1.default.string().min(1).max(50).optional(),
    lastName: joi_1.default.string().min(1).max(50).optional(),
    company: joi_1.default.string().min(1).max(100).optional(),
    industry: joi_1.default.string().min(1).max(50).optional(),
    website: joi_1.default.string().uri().optional(),
    phone: joi_1.default.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional(),
    preferences: joi_1.default.object({
        emailNotifications: joi_1.default.boolean().optional(),
        analysisReminders: joi_1.default.boolean().optional(),
        weeklyReports: joi_1.default.boolean().optional(),
        theme: joi_1.default.string().valid('light', 'dark', 'auto').optional(),
        timezone: joi_1.default.string().optional()
    }).optional()
});
const changePasswordSchema = joi_1.default.object({
    currentPassword: joi_1.default.string().min(1).required(),
    newPassword: joi_1.default.string().min(8).max(128).required()
});
const deleteAccountSchema = joi_1.default.object({
    password: joi_1.default.string().min(1).required()
});
router.get('/', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const profile = await profileService_1.ProfileService.getUserProfile(req.user.id);
        if (!profile) {
            res.status(404).json({ error: 'Profile not found' });
            return;
        }
        res.json({ profile });
    }
    catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});
router.put('/', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const { error, value } = updateProfileSchema.validate(req.body);
        if (error) {
            res.status(400).json({ error: error.details[0].message });
            return;
        }
        const updatedProfile = await profileService_1.ProfileService.updateUserProfile(req.user.id, value);
        res.json({
            message: 'Profile updated successfully',
            profile: updatedProfile
        });
    }
    catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: error.message || 'Failed to update profile' });
    }
});
router.put('/password', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const { error, value } = changePasswordSchema.validate(req.body);
        if (error) {
            res.status(400).json({ error: error.details[0].message });
            return;
        }
        await profileService_1.ProfileService.changePassword(req.user.id, value);
        res.json({ message: 'Password changed successfully' });
    }
    catch (error) {
        console.error('Change password error:', error);
        res.status(400).json({ error: error.message || 'Failed to change password' });
    }
});
router.get('/stats', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const stats = await profileService_1.ProfileService.getUserStats(req.user.id);
        res.json({ stats });
    }
    catch (error) {
        console.error('Get user stats error:', error);
        res.status(500).json({ error: 'Failed to get user statistics' });
    }
});
router.delete('/', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const { error, value } = deleteAccountSchema.validate(req.body);
        if (error) {
            res.status(400).json({ error: error.details[0].message });
            return;
        }
        await profileService_1.ProfileService.deleteUserAccount(req.user.id, value.password);
        res.json({ message: 'Account deleted successfully' });
    }
    catch (error) {
        console.error('Delete account error:', error);
        res.status(400).json({ error: error.message || 'Failed to delete account' });
    }
});
exports.default = router;
//# sourceMappingURL=profile.js.map