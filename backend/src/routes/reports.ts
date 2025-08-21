import { Router, Response } from 'express';
import { ReportGeneratorService } from '../services/reportGeneratorService';
import { pool } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import path from 'path';

const router = Router();

// Generate and export PDF report
router.post('/:id/export', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id: analysisId } = req.params;

    if (!req.user) {
       res.status(401).json({ error: 'User not authenticated' });
       return;
    }

    // Get analysis data
    const result = await pool.query(
      'SELECT competitors, summary, user_id FROM analyses WHERE id = $1 AND status = $2',
      [analysisId, 'completed']
    );

    if (result.rows.length === 0) {
       res.status(404).json({ error: 'Analysis not found or not completed' });
       return;
    }

    const analysis = result.rows[0];

    // Check if user owns this analysis
    if (analysis.user_id !== req.user.id) {
       res.status(403).json({ error: 'Access denied' });
       return;
    }

    // Generate PDF report
    const fileName = await ReportGeneratorService.generatePDFReport(
      analysis.competitors,
      analysis.summary,
      analysisId
    );

    // Update analysis with report URL
    await pool.query(
      'UPDATE analyses SET report_url = $1 WHERE id = $2',
      [fileName, analysisId]
    );

    // Return download URL (expires in 1 hour)
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    
    res.json({
      downloadUrl: `/api/reports/download/${fileName}`,
      expiresAt
    });
  } catch (error: any) {
    console.error('Export report error:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
});

// Download PDF report
router.get('/download/:fileName', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fileName } = req.params;

    if (!req.user) {
       res.status(401).json({ error: 'User not authenticated' });
       return;
    }

    // Verify the report belongs to the user
    const result = await pool.query(
      'SELECT id FROM analyses WHERE report_url = $1 AND user_id = $2',
      [fileName, req.user.id]
    );

    if (result.rows.length === 0) {
       res.status(404).json({ error: 'Report not found or access denied' });
       return;
    }

    // Get file path
    const filePath = await ReportGeneratorService.getReportPath(fileName);

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    // Send file
    res.sendFile(path.resolve(filePath), (err) => {
      if (err) {
        console.error('Error sending file:', err);
        if (!res.headersSent) {
          res.status(404).json({ error: 'File not found' });
        }
      }
    });
  } catch (error: any) {
    console.error('Download report error:', error);
    res.status(500).json({ error: 'Failed to download report' });
  }
});

export default router;