import { pool } from '../config/database';
import bcrypt from 'bcryptjs';

export interface UserProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  industry?: string;
  website?: string;
  phone?: string;
  subscription: string;
  createdAt: Date;
  updatedAt?: Date;
  preferences: {
    emailNotifications: boolean;
    analysisReminders: boolean;
    weeklyReports: boolean;
    theme: 'light' | 'dark' | 'auto';
    timezone: string;
  };
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  company?: string;
  industry?: string;
  website?: string;
  phone?: string;
  preferences?: Partial<UserProfile['preferences']>;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export class ProfileService {
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const result = await pool.query(`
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
      
      // Parse preferences or set defaults
      let preferences;
      try {
        preferences = user.preferences ? JSON.parse(user.preferences) : {};
      } catch {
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
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw new Error('Failed to get user profile');
    }
  }

  static async updateUserProfile(userId: string, updates: UpdateProfileRequest): Promise<UserProfile> {
    try {
      // Build dynamic query
      const updateFields: string[] = [];
      const values: any[] = [];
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

      // Handle preferences update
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

      // Add updated_at timestamp
      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(userId);

      const query = `
        UPDATE users 
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount}
        RETURNING id
      `;

      await pool.query(query, values);

      // Return updated profile
      const updatedProfile = await this.getUserProfile(userId);
      if (!updatedProfile) {
        throw new Error('Failed to retrieve updated profile');
      }

      return updatedProfile;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update user profile');
    }
  }

  static async changePassword(userId: string, passwordData: ChangePasswordRequest): Promise<void> {
    try {
      // Verify current password
      const result = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);
      
      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      const currentHashedPassword = result.rows[0].password;
      const isCurrentPasswordValid = await bcrypt.compare(passwordData.currentPassword, currentHashedPassword);

      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password
      if (passwordData.newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long');
      }

      // Hash new password
      const saltRounds = 12;
      const hashedNewPassword = await bcrypt.hash(passwordData.newPassword, saltRounds);

      // Update password
      await pool.query(
        'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [hashedNewPassword, userId]
      );
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  static async deleteUserAccount(userId: string, password: string): Promise<void> {
    try {
      // Verify password before deletion
      const result = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);
      
      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      const hashedPassword = result.rows[0].password;
      const isPasswordValid = await bcrypt.compare(password, hashedPassword);

      if (!isPasswordValid) {
        throw new Error('Password is incorrect');
      }

      // Delete user (analyses will be cascade deleted due to foreign key constraint)
      await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    } catch (error) {
      console.error('Error deleting user account:', error);
      throw error;
    }
  }

  static async getUserStats(userId: string): Promise<{
    totalAnalyses: number;
    completedAnalyses: number;
    lastAnalysisDate?: Date;
    subscription: string;
    accountAge: number; // days
  }> {
    try {
      const [analysisStats, userInfo] = await Promise.all([
        pool.query(`
          SELECT 
            COUNT(*) as total_analyses,
            COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_analyses,
            MAX(created_at) as last_analysis_date
          FROM analyses 
          WHERE user_id = $1
        `, [userId]),
        pool.query(`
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

      const accountAge = Math.floor(
        (Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        totalAnalyses: parseInt(stats.total_analyses) || 0,
        completedAnalyses: parseInt(stats.completed_analyses) || 0,
        lastAnalysisDate: stats.last_analysis_date ? new Date(stats.last_analysis_date) : undefined,
        subscription: user.subscription,
        accountAge
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      throw new Error('Failed to get user statistics');
    }
  }
}