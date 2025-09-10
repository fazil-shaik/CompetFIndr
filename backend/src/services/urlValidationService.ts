import axios from 'axios';
import { URL } from 'url';

export interface ValidationResult {
  url: string;
  isValid: boolean;
  error?: string;
  cleanedUrl?: string;
  statusCode?: number;
}

export class URLValidationService {
  static async isValidUrl(url: string): Promise<boolean> {
    try {
      const result = await this.validateUrl(url);
      return result.isValid;
    } catch (error) {
      return false;
    }
  }
  static async validateUrl(url: string): Promise<ValidationResult> {
    try {
      // Clean and normalize URL
      let cleanedUrl = url.trim();
      if (!cleanedUrl.startsWith('http://') && !cleanedUrl.startsWith('https://')) {
        cleanedUrl = 'https://' + cleanedUrl;
      }

      // Validate URL format
      try {
        new URL(cleanedUrl);
      } catch (error) {
        return {
          url,
          isValid: false,
          error: 'Invalid URL format'
        };
      }

      // Check if URL is accessible
      try {
        const response = await axios.head(cleanedUrl, {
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
      } catch (error: any) {
        // Try GET request if HEAD fails
        try {
          const response = await axios.get(cleanedUrl, {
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
        } catch (getError: any) {
          return {
            url,
            isValid: false,
            error: `URL not accessible: ${getError.message}`,
            cleanedUrl
          };
        }
      }
    } catch (error: any) {
      return {
        url,
        isValid: false,
        error: error.message
      };
    }
  }

  static async validateUrls(urls: string[]): Promise<ValidationResult[]> {
    const validationPromises = urls.map(url => this.validateUrl(url));
    return Promise.all(validationPromises);
  }

  static filterValidUrls(validationResults: ValidationResult[]): string[] {
    return validationResults
      .filter(result => result.isValid && result.cleanedUrl)
      .map(result => result.cleanedUrl!);
  }
}