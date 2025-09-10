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
export declare class ProfileService {
    static getUserProfile(userId: string): Promise<UserProfile | null>;
    static updateUserProfile(userId: string, updates: UpdateProfileRequest): Promise<UserProfile>;
    static changePassword(userId: string, passwordData: ChangePasswordRequest): Promise<void>;
    static deleteUserAccount(userId: string, password: string): Promise<void>;
    static getUserStats(userId: string): Promise<{
        totalAnalyses: number;
        completedAnalyses: number;
        lastAnalysisDate?: Date;
        subscription: string;
        accountAge: number;
    }>;
}
//# sourceMappingURL=profileService.d.ts.map