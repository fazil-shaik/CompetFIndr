"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileService = void 0;
const database_1 = require("../config/database");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class ProfileService {
    static async getUserProfile(userId) {
        try {
            const result = await database_1.pool.query(`
        SELECT 
          id, email, first_name, last_name, company, industry, 
          website, phone, subscription, created_at, updated_at,
          preferences
        FROM users 
        WHERE id = $1
      `, [userId]);
            if (result.rows.length === 0) {
                return null;
            }
            const user = result.rows[0];
            let preferences;
            try {
                preferences = user.preferences ? JSON.parse(user.preferences) : {};
            }
            catch {
                preferences = {};
            }
            return {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                company: user.company,
                industry: user.industry,
                website: user.website,
                phone: user.phone,
                subscription: user.subscription,
                createdAt: user.created_at,
                updatedAt: user.updated_at,
                preferences: {
                    emailNotifications: preferences.emailNotifications ?? true,
                    analysisReminders: preferences.analysisReminders ?? true,
                    weeklyReports: preferences.weeklyReports ?? false,
                    theme: preferences.theme ?? 'light',
                    timezone: preferences.timezone ?? 'UTC'
                }
            };
        }
        catch (error) {
            console.error('Error getting user profile:', error);
            throw new Error('Failed to get user profile');
        }
    }
    static async updateUserProfile(userId, updates) {
        try {
            const updateFields = [];
            const values = [];
            let paramCount = 1;
            if (updates.firstName !== undefined) {
                updateFields.push(`first_name = $${paramCount++}`);
                values.push(updates.firstName);
            }
            if (updates.lastName !== undefined) {
                updateFields.push(`last_name = $${paramCount++}`);
                values.push(updates.lastName);
            }
            if (updates.company !== undefined) {
                updateFields.push(`company = $${paramCount++}`);
                values.push(updates.company);
            }
            if (updates.industry !== undefined) {
                updateFields.push(`industry = $${paramCount++}`);
                values.push(updates.industry);
            }
            if (updates.website !== undefined) {
                updateFields.push(`website = $${paramCount++}`);
                values.push(updates.website);
            }
            if (updates.phone !== undefined) {
                updateFields.push(`phone = $${paramCount++}`);
                values.push(updates.phone);
            }
            if (updates.preferences) {
                const currentProfile = await this.getUserProfile(userId);
                if (currentProfile) {
                    const updatedPreferences = {
                        ...currentProfile.preferences,
                        ...updates.preferences
                    };
                    updateFields.push(`preferences = $${paramCount++}`);
                    values.push(JSON.stringify(updatedPreferences));
                }
            }
            if (updateFields.length === 0) {
                throw new Error('No fields to update');
            }
            updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
            values.push(userId);
            const query = `
        UPDATE users 
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING id
      `;
            await database_1.pool.query(query, values);
            const updatedProfile = await this.getUserProfile(userId);
            if (!updatedProfile) {
                throw new Error('Failed to retrieve updated profile');
            }
            return updatedProfile;
        }
        catch (error) {
            console.error('Error updating user profile:', error);
            throw new Error('Failed to update user profile');
        }
    }
    static async changePassword(userId, passwordData) {
        try {
            const result = await database_1.pool.query('SELECT password FROM users WHERE id = $1', [userId]);
            if (result.rows.length === 0) {
                throw new Error('User not found');
            }
            const currentHashedPassword = result.rows[0].password;
            const isCurrentPasswordValid = await bcryptjs_1.default.compare(passwordData.currentPassword, currentHashedPassword);
            if (!isCurrentPasswordValid) {
                throw new Error('Current password is incorrect');
            }
            if (passwordData.newPassword.length < 8) {
                throw new Error('New password must be at least 8 characters long');
            }
            const saltRounds = 12;
            const hashedNewPassword = await bcryptjs_1.default.hash(passwordData.newPassword, saltRounds);
            await database_1.pool.query('UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [hashedNewPassword, userId]);
        }
        catch (error) {
            console.error('Error changing password:', error);
            throw error;
        }
    }
    static async deleteUserAccount(userId, password) {
        try {
            const result = await database_1.pool.query('SELECT password FROM users WHERE id = $1', [userId]);
            if (result.rows.length === 0) {
                throw new Error('User not found');
            }
            const hashedPassword = result.rows[0].password;
            const isPasswordValid = await bcryptjs_1.default.compare(password, hashedPassword);
            if (!isPasswordValid) {
                throw new Error('Password is incorrect');
            }
            await database_1.pool.query('DELETE FROM users WHERE id = $1', [userId]);
        }
        catch (error) {
            console.error('Error deleting user account:', error);
            throw error;
        }
    }
    static async getUserStats(userId) {
        try {
            const [analysisStats, userInfo] = await Promise.all([
                database_1.pool.query(`
          SELECT 
            COUNT(*) as total_analyses,
            COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_analyses,
            MAX(created_at) as last_analysis_date
          FROM analyses 
          WHERE user_id = $1
        `, [userId]),
                database_1.pool.query(`
          SELECT subscription, created_at 
          FROM users 
          WHERE id = $1
        `, [userId])
            ]);
            const stats = analysisStats.rows[0];
            const user = userInfo.rows[0];
            if (!user) {
                throw new Error('User not found');
            }
            const accountAge = Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24));
            return {
                totalAnalyses: parseInt(stats.total_analyses) || 0,
                completedAnalyses: parseInt(stats.completed_analyses) || 0,
                lastAnalysisDate: stats.last_analysis_date ? new Date(stats.last_analysis_date) : undefined,
                subscription: user.subscription,
                accountAge
            };
        }
        catch (error) {
            console.error('Error getting user stats:', error);
            throw new Error('Failed to get user statistics');
        }
    }
}
exports.ProfileService = ProfileService;
//# sourceMappingURL=profileService.js.map