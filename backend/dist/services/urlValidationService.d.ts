export interface ValidationResult {
    url: string;
    isValid: boolean;
    error?: string;
    cleanedUrl?: string;
    statusCode?: number;
}
export declare class URLValidationService {
    static isValidUrl(url: string): Promise<boolean>;
    static validateUrl(url: string): Promise<ValidationResult>;
    static validateUrls(urls: string[]): Promise<ValidationResult[]>;
    static filterValidUrls(validationResults: ValidationResult[]): string[];
}
//# sourceMappingURL=urlValidationService.d.ts.map