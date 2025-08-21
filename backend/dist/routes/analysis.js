"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const analysisOrchestrator_1 = require("../services/analysisOrchestrator");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const startAnalysisSchema = joi_1.default.object({
    urls: joi_1.default.array().items(joi_1.default.string().uri()).min(1).max(5).required()
});
router.post('/start', auth_1.authenticateToken, async (req, res) => {
    try {
        const { error, value } = startAnalysisSchema.validate(req.body);
        if (error) {
            res.status(400).json({ error: error.details[0].message });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const { urls } = value;
        const result = await analysisOrchestrator_1.AnalysisOrchestrator.startAnalysis(urls, req.user.id);
        res.json(result);
    }
    catch (error) {
        console.error('Start analysis error:', error);
        res.status(500).json({ error: error.message || 'Failed to start analysis' });
    }
});
router.get('/:id/status', auth_1.authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await analysisOrchestrator_1.AnalysisOrchestrator.getAnalysisStatus(id);
        res.json(result);
    }
    catch (error) {
        console.error('Get analysis status error:', error);
        res.status(500).json({ error: 'Failed to get analysis status' });
    }
});
router.get('/:id/results', auth_1.authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await analysisOrchestrator_1.AnalysisOrchestrator.getAnalysisStatus(id);
        if (result.status !== 'completed') {
            res.status(202).json({
                message: 'Analysis not completed yet',
                status: result.status,
                progress: result.progress
            });
            return;
        }
        res.json(result);
    }
    catch (error) {
        console.error('Get analysis results error:', error);
        res.status(500).json({ error: 'Failed to get analysis results' });
    }
});
router.get('/history', auth_1.authenticateToken, async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const analyses = await analysisOrchestrator_1.AnalysisOrchestrator.getUserAnalyses(req.user.id);
        res.json({ analyses });
    }
    catch (error) {
        console.error('Get user analyses error:', error);
        res.status(500).json({ error: 'Failed to get user analyses' });
    }
});
exports.default = router;
//# sourceMappingURL=analysis.js.map