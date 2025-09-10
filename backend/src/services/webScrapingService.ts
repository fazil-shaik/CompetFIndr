import puppeteer from 'puppeteer';
import { ScrapedData } from '../types';
import { CacheService } from './cacheService';

export class WebScrapingService {
  static async scrapeWebsite(url: string): Promise<ScrapedData> {
    // Check cache first
    const cached = await CacheService.getCachedScrapedData(url);
    if (cached) {
      return cached;
    }

    let browser;
    
    try {
      browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      });

      const page = await browser.newPage();
      
      // Set user agent to avoid bot detection
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      
      // Set viewport
      await page.setViewport({ width: 1920, height: 1080 });

      // Navigate to the page
      await page.goto(url, { 
        waitUntil: 'networkidle2', 
        timeout: 30000 
      });

      // Extract data
      const scrapedData = await page.evaluate(() => {
        // Helper function to extract text content
        const getTextContent = (selector: string): string => {
          const element = document.querySelector(selector);
          return element?.textContent?.trim() || '';
        };

        // Helper function to extract multiple elements
        const getMultipleTextContent = (selector: string): string[] => {
          const elements = document.querySelectorAll(selector);
          return Array.from(elements).map((el: Element) => el.textContent?.trim() || '').filter(text => text);
        };

        // Extract title
        const title = document.title || getTextContent('h1') || '';

        // Extract description
        const metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement;
        const description = 
          metaDesc?.content ||
          getTextContent('meta[property="og:description"]') ||
          getTextContent('.description, .intro, .summary') ||
          '';

        // Extract main content
        const contentSelectors = [
          'main', '.main-content', '.content', '.page-content',
          'article', '.article', '.post-content', 'section'
        ];
        
        let content = '';
        for (const selector of contentSelectors) {
          content = getTextContent(selector);
          if (content && content.length > 100) break;
        }

        // If no main content found, get body text (limited)
        if (!content) {
          content = document.body.textContent?.slice(0, 2000) || '';
        }

        // Extract pricing information
        const pricingKeywords = ['price', 'pricing', 'cost', 'fee', 'plan', 'subscription', '$', '€', '£'];
        const pricingElements = document.querySelectorAll('*');
        const pricing: string[] = [];
        
        Array.from(pricingElements).forEach((el: Element) => {
          const text = el.textContent?.toLowerCase() || '';
          const hasPrice = pricingKeywords.some(keyword => text.includes(keyword));
          
          if (hasPrice && el.textContent && el.textContent.length < 200) {
            const priceText = el.textContent.trim();
            if (priceText && !pricing.includes(priceText)) {
              pricing.push(priceText);
            }
          }
        });

        // Extract services/features
        const serviceSelectors = [
          '.service', '.feature', '.offering', '.product',
          'ul li', '.list-item', '.benefit', '.capability'
        ];
        
        const services: string[] = [];
        serviceSelectors.forEach(selector => {
          const items = getMultipleTextContent(selector);
          items.forEach(item => {
            if (item.length > 10 && item.length < 200 && !services.includes(item)) {
              services.push(item);
            }
          });
        });

        // Extract value propositions
        const valuePropositionSelectors = [
          '.hero', '.banner', '.tagline', '.slogan', '.value-prop',
          'h1', 'h2', '.headline', '.subtitle'
        ];
        
        const valuePropositions: string[] = [];
        valuePropositionSelectors.forEach(selector => {
          const items = getMultipleTextContent(selector);
          items.forEach(item => {
            if (item.length > 20 && item.length < 300 && !valuePropositions.includes(item)) {
              valuePropositions.push(item);
            }
          });
        });

        return {
          title,
          description,
          content: content.slice(0, 5000), // Limit content length
          pricing: pricing.slice(0, 10), // Limit pricing items
          services: services.slice(0, 20), // Limit services
          valuePropositions: valuePropositions.slice(0, 10) // Limit value props
        };
      });

      const result: ScrapedData = {
        title: scrapedData.title,
        description: scrapedData.description,
        content: scrapedData.content,
        url,
        keywords: [], // Will be extracted from content later
        headings: {
          h1: [],
          h2: [],
          h3: []
        },
        images: [],
        links: [],
        socialMedia: [],
        contactInfo: {
          emails: [],
          phones: [],
          addresses: []
        },
        technologies: [],
        services: scrapedData.services,
        valuePropositions: scrapedData.valuePropositions,
        pricing: scrapedData.pricing,
        loadTime: 0,
        wordCount: scrapedData.content.split(' ').length,
        lastScraped: new Date()
      };

      // Cache the result
      await CacheService.cacheScrapedData(url, result);
      return result;

    } catch (error) {
      console.error(`Error scraping ${url}:`, error);
      return {
        title: '',
        description: '',
        content: '',
        url,
        keywords: [],
        headings: {
          h1: [],
          h2: [],
          h3: []
        },
        images: [],
        links: [],
        socialMedia: [],
        contactInfo: {
          emails: [],
          phones: [],
          addresses: []
        },
        technologies: [],
        services: [],
        valuePropositions: [],
        pricing: [],
        loadTime: 0,
        wordCount: 0,
        lastScraped: new Date()
      };
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  static async scrapeMultipleWebsites(urls: string[]): Promise<ScrapedData[]> {
    const scrapePromises = urls.map(url => this.scrapeWebsite(url));
    return Promise.all(scrapePromises);
  }
}