"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reportGeneratorService_1 = require("../services/reportGeneratorService");
const database_1 = require("../config/database");
const auth_1 = require("../middleware/auth");
const path_1 = __importDefault(require("path"));
const router = (0, express_1.Router)();
router.post('/:id/export', auth_1.authenticateToken, async (req, res) => {
    try {
        const { id: analysisId } = req.params;
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const result = await database_1.pool.query('SELECT competitors, summary, user_id FROM analyses WHERE id = $1 AND status = $2', [analysisId, 'completed']);
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Analysis not found or not completed' });
            return;
        }
        const analysis = result.rows[0];
        if (analysis.user_id !== req.user.id) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }
        const fileName = await reportGeneratorService_1.ReportGeneratorService.generatePDFReport(analysis.competitors, analysis.summary, analysisId);
        await database_1.pool.query('UPDATE analyses SET report_url = $1 WHERE id = $2', [fileName, analysisId]);
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        res.json({
            downloadUrl: `/api/reports/download/${fileName}`,
            expiresAt
        });
    }
    catch (error) {
        console.error('Export report error:', error);
        res.status(500).json({ error: 'Failed to export report' });
    }
});
router.get('/download/:fileName', auth_1.authenticateToken, async (req, res) => {
    try {
        const { fileName } = req.params;
        if (!req.user) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const result = await database_1.pool.query('SELECT id FROM analyses WHERE report_url = $1 AND user_id = $2', [fileName, req.user.id]);
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Report not found or access denied' });
            return;
        }
        const filePath = await reportGeneratorService_1.ReportGeneratorService.getReportPath(fileName);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.sendFile(path_1.default.resolve(filePath), (err) => {
            if (err) {
                console.error('Error sending file:', err);
                if (!res.headersSent) {
                    res.status(404).json({ error: 'File not found' });
                }
            }
        });
    }
    catch (error) {
        console.error('Download report error:', error);
        res.status(500).json({ error: 'Failed to download report' });
    }
});
exports.default = router;
//# sourceMappingURL=reports.js.map