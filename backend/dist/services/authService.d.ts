import { User, AuthResponse } from '../types';
export declare class AuthService {
    static register(email: string, password: string): Promise<AuthResponse>;
    static login(email: string, password: string): Promise<AuthResponse>;
    static getUserById(id: string): Promise<User | null>;
}
//# sourceMappingURL=authService.d.ts.map