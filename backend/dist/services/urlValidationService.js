"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.URLValidationService = void 0;
const axios_1 = __importDefault(require("axios"));
const url_1 = require("url");
class URLValidationService {
    static async isValidUrl(url) {
        try {
            const result = await this.validateUrl(url);
            return result.isValid;
        }
        catch (error) {
            return false;
        }
    }
    static async validateUrl(url) {
        try {
            let cleanedUrl = url.trim();
            if (!cleanedUrl.startsWith('http://') && !cleanedUrl.startsWith('https://')) {
                cleanedUrl = 'https://' + cleanedUrl;
            }
            try {
                new url_1.URL(cleanedUrl);
            }
            catch (error) {
                return {
                    url,
                    isValid: false,
                    error: 'Invalid URL format'
                };
            }
            try {
                const response = await axios_1.default.head(cleanedUrl, {
                    timeout: 10000,
                    maxRedirects: 5,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    }
                });
                return {
                    url,
                    isValid: true,
                    cleanedUrl,
                    statusCode: response.status
                };
            }
            catch (error) {
                try {
                    const response = await axios_1.default.get(cleanedUrl, {
                        timeout: 10000,
                        maxRedirects: 5,
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                        }
                    });
                    return {
                        url,
                        isValid: true,
                        cleanedUrl,
                        statusCode: response.status
                    };
                }
                catch (getError) {
                    return {
                        url,
                        isValid: false,
                        error: `URL not accessible: ${getError.message}`,
                        cleanedUrl
                    };
                }
            }
        }
        catch (error) {
            return {
                url,
                isValid: false,
                error: error.message
            };
        }
    }
    static async validateUrls(urls) {
        const validationPromises = urls.map(url => this.validateUrl(url));
        return Promise.all(validationPromises);
    }
    static filterValidUrls(validationResults) {
        return validationResults
            .filter(result => result.isValid && result.cleanedUrl)
            .map(result => result.cleanedUrl);
    }
}
exports.URLValidationService = URLValidationService;
//# sourceMappingURL=urlValidationService.js.map