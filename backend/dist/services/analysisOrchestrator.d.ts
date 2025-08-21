import { AnalysisHistory, AnalysisResponse } from '../types';
export declare class AnalysisOrchestrator {
    static startAnalysis(urls: string[], userId: string): Promise<AnalysisResponse>;
    static getAnalysisStatus(analysisId: string): Promise<AnalysisResponse>;
    private static processAnalysis;
    private static updateProgress;
    private static updateAnalysisStatus;
    static getUserAnalyses(userId: string): Promise<AnalysisHistory[]>;
}
//# sourceMappingURL=analysisOrchestrator.d.ts.map