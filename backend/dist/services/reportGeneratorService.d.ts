import { CompetitorAnalysis } from '../types';
export declare class ReportGeneratorService {
    private static reportsDir;
    static generatePDFReport(competitors: CompetitorAnalysis[], summary: string, analysisId: string): Promise<string>;
    private static generateHTMLReport;
    static getReportPath(fileName: string): Promise<string>;
    static deleteReport(fileName: string): Promise<void>;
}
//# sourceMappingURL=reportGeneratorService.d.ts.map