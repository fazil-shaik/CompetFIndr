"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportGeneratorService = void 0;
const puppeteer_1 = __importDefault(require("puppeteer"));
const uuid_1 = require("uuid");
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
class ReportGeneratorService {
    static async generatePDFReport(competitors, summary, analysisId) {
        try {
            await promises_1.default.mkdir(this.reportsDir, { recursive: true });
            const reportId = (0, uuid_1.v4)();
            const fileName = `competitor-analysis-${reportId}.pdf`;
            const filePath = path_1.default.join(this.reportsDir, fileName);
            const htmlContent = this.generateHTMLReport(competitors, summary, analysisId);
            const browser = await puppeteer_1.default.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = await browser.newPage();
            await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
            await page.pdf({
                path: filePath,
                format: 'A4',
                printBackground: true,
                margin: {
                    top: '20mm',
                    right: '15mm',
                    bottom: '20mm',
                    left: '15mm'
                }
            });
            await browser.close();
            return fileName;
        }
        catch (error) {
            console.error('Error generating PDF report:', error);
            throw new Error('Failed to generate PDF report');
        }
    }
    static generateHTMLReport(competitors, summary, analysisId) {
        const currentDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Competitor Analysis Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #fff;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 0;
            text-align: center;
            margin-bottom: 40px;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            font-weight: 300;
        }
        
        .header p {
            font-size: 1.1em;
            opacity: 0.9;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 0 20px;
        }
        
        .section {
            margin-bottom: 40px;
            page-break-inside: avoid;
        }
        
        .section h2 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
            margin-bottom: 20px;
            font-size: 1.8em;
        }
        
        .executive-summary {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 10px;
            border-left: 5px solid #3498db;
            margin-bottom: 40px;
        }
        
        .executive-summary h3 {
            color: #2c3e50;
            margin-bottom: 15px;
            font-size: 1.4em;
        }
        
        .executive-summary p {
            font-size: 1.1em;
            line-height: 1.8;
            color: #555;
        }
        
        .competitor-card {
            background: #fff;
            border: 1px solid #e1e8ed;
            border-radius: 10px;
            padding: 30px;
            margin-bottom: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            page-break-inside: avoid;
        }
        
        .competitor-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #ecf0f1;
        }
        
        .competitor-name {
            font-size: 1.5em;
            font-weight: 600;
            color: #2c3e50;
        }
        
        .competitor-url {
            color: #3498db;
            text-decoration: none;
            font-size: 0.9em;
        }
        
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 20px;
            margin-bottom: 25px;
        }
        
        .metric {
            text-align: center;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        
        .metric-value {
            font-size: 1.8em;
            font-weight: bold;
            color: #2c3e50;
            display: block;
        }
        
        .metric-label {
            font-size: 0.9em;
            color: #7f8c8d;
            margin-top: 5px;
        }
        
        .insights-section {
            margin-top: 25px;
        }
        
        .insights-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }
        
        .insight-category {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
        }
        
        .insight-category h4 {
            margin-bottom: 15px;
            font-size: 1.2em;
        }
        
        .strengths h4 { color: #27ae60; }
        .weaknesses h4 { color: #e74c3c; }
        .opportunities h4 { color: #f39c12; }
        
        .insight-item {
            background: white;
            padding: 12px;
            margin-bottom: 10px;
            border-radius: 6px;
            border-left: 4px solid #bdc3c7;
            font-size: 0.9em;
        }
        
        .strengths .insight-item { border-left-color: #27ae60; }
        .weaknesses .insight-item { border-left-color: #e74c3c; }
        .opportunities .insight-item { border-left-color: #f39c12; }
        
        .insight-category-tag {
            display: inline-block;
            background: #ecf0f1;
            color: #2c3e50;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 0.8em;
            margin-bottom: 5px;
        }
        
        .confidence {
            float: right;
            font-size: 0.8em;
            color: #7f8c8d;
        }
        
        .footer {
            margin-top: 60px;
            padding: 30px 0;
            border-top: 1px solid #ecf0f1;
            text-align: center;
            color: #7f8c8d;
            font-size: 0.9em;
        }
        
        .page-break {
            page-break-before: always;
        }
        
        @media print {
            .header {
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="container">
            <h1>Competitor Analysis Report</h1>
            <p>Generated on ${currentDate} | Analysis ID: ${analysisId}</p>
        </div>
    </div>

    <div class="container">
        <div class="executive-summary">
            <h3>Executive Summary</h3>
            <p>${summary}</p>
        </div>

        <div class="section">
            <h2>Competitor Analysis (${competitors.length} Competitors)</h2>
            
            ${competitors.map((competitor, index) => `
                ${index > 0 ? '<div class="page-break"></div>' : ''}
                <div class="competitor-card">
                    <div class="competitor-header">
                        <div>
                            <div class="competitor-name">${competitor.companyName}</div>
                            <a href="${competitor.url}" class="competitor-url">${competitor.url}</a>
                        </div>
                    </div>
                    
                    <div class="metrics-grid">
                        <div class="metric">
                            <span class="metric-value">${competitor.seoMetrics.domainAuthority}</span>
                            <div class="metric-label">Domain Authority</div>
                        </div>
                        <div class="metric">
                            <span class="metric-value">${competitor.reviewSummary.averageRating.toFixed(1)}</span>
                            <div class="metric-label">Avg Rating</div>
                        </div>
                        <div class="metric">
                            <span class="metric-value">${competitor.reviewSummary.totalReviews}</span>
                            <div class="metric-label">Total Reviews</div>
                        </div>
                        <div class="metric">
                            <span class="metric-value">${competitor.seoMetrics.backlinks.toLocaleString()}</span>
                            <div class="metric-label">Backlinks</div>
                        </div>
                    </div>
                    
                    <div class="insights-section">
                        <div class="insights-grid">
                            <div class="insight-category strengths">
                                <h4>Strengths (${competitor.strengths?.length || 0})</h4>
                                ${competitor.strengths?.map(insight => `
                                    <div class="insight-item">
                                        <div class="insight-category-tag">${insight.category}</div>
                                        <div class="confidence">${Math.round((insight.confidence || 0) * 100)}%</div>
                                        <div>${insight.description}</div>
                                    </div>
                                `).join('') || ''}
                                ${(competitor.strengths?.length || 0) === 0 ? '<div class="insight-item">No strengths identified</div>' : ''}
                            </div>
                            
                            <div class="insight-category weaknesses">
                                <h4>Weaknesses (${competitor.weaknesses?.length || 0})</h4>
                                ${competitor.weaknesses?.map(insight => `
                                    <div class="insight-item">
                                        <div class="insight-category-tag">${insight.category}</div>
                                        <div class="confidence">${Math.round((insight.confidence || 0) * 100)}%</div>
                                        <div>${insight.description}</div>
                                    </div>
                                `).join('') || ''}
                                ${(competitor.weaknesses?.length || 0) === 0 ? '<div class="insight-item">No weaknesses identified</div>' : ''}
                            </div>
                            
                            <div class="insight-category opportunities">
                                <h4>Opportunities (${competitor.opportunities?.length || 0})</h4>
                                ${competitor.opportunities?.map(insight => `
                                    <div class="insight-item">
                                        <div class="insight-category-tag">${insight.category}</div>
                                        <div class="confidence">${Math.round((insight.confidence || 0) * 100)}%</div>
                                        <div>${insight.description}</div>
                                    </div>
                                `).join('') || ''}
                                ${(competitor.opportunities?.length || 0) === 0 ? '<div class="insight-item">No opportunities identified</div>' : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    </div>

    <div class="footer">
        <div class="container">
            <p>This report was generated by CompeteAI - AI-Powered Competitor Analysis</p>
            <p>Report contains analysis of publicly available data and AI-generated insights</p>
        </div>
    </div>
</body>
</html>`;
    }
    static async getReportPath(fileName) {
        return path_1.default.join(this.reportsDir, fileName);
    }
    static async deleteReport(fileName) {
        try {
            const filePath = path_1.default.join(this.reportsDir, fileName);
            await promises_1.default.unlink(filePath);
        }
        catch (error) {
            console.error('Error deleting report:', error);
        }
    }
}
exports.ReportGeneratorService = ReportGeneratorService;
ReportGeneratorService.reportsDir = path_1.default.join(process.cwd(), 'reports');
//# sourceMappingURL=reportGeneratorService.js.map