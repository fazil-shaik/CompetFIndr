"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebScrapingService = void 0;
const puppeteer_1 = __importDefault(require("puppeteer"));
const cacheService_1 = require("./cacheService");
class WebScrapingService {
    static async scrapeWebsite(url) {
        const cached = await cacheService_1.CacheService.getCachedScrapedData(url);
        if (cached) {
            return cached;
        }
        let browser;
        try {
            browser = await puppeteer_1.default.launch({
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
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
            await page.setViewport({ width: 1920, height: 1080 });
            await page.goto(url, {
                waitUntil: 'networkidle2',
                timeout: 30000
            });
            const scrapedData = await page.evaluate(() => {
                const getTextContent = (selector) => {
                    const element = document.querySelector(selector);
                    return element?.textContent?.trim() || '';
                };
                const getMultipleTextContent = (selector) => {
                    const elements = document.querySelectorAll(selector);
                    return Array.from(elements).map((el) => el.textContent?.trim() || '').filter(text => text);
                };
                const title = document.title || getTextContent('h1') || '';
                const metaDesc = document.querySelector('meta[name="description"]');
                const description = metaDesc?.content ||
                    getTextContent('meta[property="og:description"]') ||
                    getTextContent('.description, .intro, .summary') ||
                    '';
                const contentSelectors = [
                    'main', '.main-content', '.content', '.page-content',
                    'article', '.article', '.post-content', 'section'
                ];
                let content = '';
                for (const selector of contentSelectors) {
                    content = getTextContent(selector);
                    if (content && content.length > 100)
                        break;
                }
                if (!content) {
                    content = document.body.textContent?.slice(0, 2000) || '';
                }
                const pricingKeywords = ['price', 'pricing', 'cost', 'fee', 'plan', 'subscription', '$', '€', '£'];
                const pricingElements = document.querySelectorAll('*');
                const pricing = [];
                Array.from(pricingElements).forEach((el) => {
                    const text = el.textContent?.toLowerCase() || '';
                    const hasPrice = pricingKeywords.some(keyword => text.includes(keyword));
                    if (hasPrice && el.textContent && el.textContent.length < 200) {
                        const priceText = el.textContent.trim();
                        if (priceText && !pricing.includes(priceText)) {
                            pricing.push(priceText);
                        }
                    }
                });
                const serviceSelectors = [
                    '.service', '.feature', '.offering', '.product',
                    'ul li', '.list-item', '.benefit', '.capability'
                ];
                const services = [];
                serviceSelectors.forEach(selector => {
                    const items = getMultipleTextContent(selector);
                    items.forEach(item => {
                        if (item.length > 10 && item.length < 200 && !services.includes(item)) {
                            services.push(item);
                        }
                    });
                });
                const valuePropositionSelectors = [
                    '.hero', '.banner', '.tagline', '.slogan', '.value-prop',
                    'h1', 'h2', '.headline', '.subtitle'
                ];
                const valuePropositions = [];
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
                    content: content.slice(0, 5000),
                    pricing: pricing.slice(0, 10),
                    services: services.slice(0, 20),
                    valuePropositions: valuePropositions.slice(0, 10)
                };
            });
            const result = {
                title: scrapedData.title,
                description: scrapedData.description,
                content: scrapedData.content,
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
                services: scrapedData.services,
                valuePropositions: scrapedData.valuePropositions,
                pricing: scrapedData.pricing,
                loadTime: 0,
                wordCount: scrapedData.content.split(' ').length,
                lastScraped: new Date()
            };
            await cacheService_1.CacheService.cacheScrapedData(url, result);
            return result;
        }
        catch (error) {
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
        }
        finally {
            if (browser) {
                await browser.close();
            }
        }
    }
    static async scrapeMultipleWebsites(urls) {
        const scrapePromises = urls.map(url => this.scrapeWebsite(url));
        return Promise.all(scrapePromises);
    }
}
exports.WebScrapingService = WebScrapingService;
//# sourceMappingURL=webScrapingService.js.map