import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY || '';
let ai = null;
if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    ai = new GoogleGenAI({ apiKey });
}

// ============== IN-MEMORY STORAGE ==============
let reports = [];

const generateId = () => Math.random().toString(36).substr(2, 9);

// ============== MOCK REPORT GENERATOR ==============
// Used when Gemini API is not available

function generateMockReport(spreadsheetData, prompt) {
    const { columns, rows } = spreadsheetData;

    // Calculate some basic stats
    const numericCols = columns.filter(c => c.type === 'number' || c.type === 'currency');
    let totalRevenue = 0;
    let avgValue = 0;

    if (numericCols.length > 0 && rows.length > 0) {
        const revenueCol = numericCols.find(c => c.label.toLowerCase().includes('revenue') || c.label.toLowerCase().includes('q'));
        if (revenueCol) {
            totalRevenue = rows.reduce((sum, row) => sum + (Number(row[revenueCol.id]) || 0), 0);
            avgValue = totalRevenue / rows.length;
        }
    }

    // Generate chart data from spreadsheet
    const chartData = rows.slice(0, 6).map(row => ({
        name: String(row[columns[0]?.id] || row.id),
        value: Number(row[columns[3]?.id]) || Math.random() * 10000
    }));

    // Generate table data
    const tableColumns = columns.slice(0, 3).map(c => c.label);
    const tableRows = rows.slice(0, 5).map(row =>
        columns.slice(0, 3).map(col => row[col.id])
    );

    return {
        _id: generateId(),
        title: prompt.includes('Q3') ? 'Q3 Financial Report' : 'Data Analysis Report',
        status: 'completed',
        spreadsheetId: spreadsheetData._id || 'unknown',
        prompt: prompt,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        sections: [
            {
                id: generateId(),
                type: 'heading',
                order: 1,
                content: {
                    level: 1,
                    text: 'Executive Summary'
                }
            },
            {
                id: generateId(),
                type: 'paragraph',
                order: 2,
                content: {
                    text: `Based on the analysis of ${rows.length} data points across ${columns.length} columns, this report provides key insights into the dataset. The data shows consistent patterns with notable variations in key metrics.`,
                    aiGenerated: true
                }
            },
            {
                id: generateId(),
                type: 'insight',
                order: 3,
                content: {
                    icon: 'trending_up',
                    title: 'Total Value',
                    description: 'Sum of all numeric values in the primary metric column',
                    metric: `$${totalRevenue.toLocaleString()}`,
                    change: 8.5,
                    changeType: 'positive'
                }
            },
            {
                id: generateId(),
                type: 'heading',
                order: 4,
                content: {
                    level: 2,
                    text: 'Trend Analysis'
                }
            },
            {
                id: generateId(),
                type: 'chart',
                order: 5,
                content: {
                    chartType: 'area',
                    title: 'Value Trend Over Time',
                    xAxisColumn: columns[0]?.label || 'Category',
                    yAxisColumn: columns[3]?.label || 'Value',
                    data: chartData,
                    colors: ['#197fe6']
                }
            },
            {
                id: generateId(),
                type: 'paragraph',
                order: 6,
                content: {
                    text: `The trend shows a general upward movement with an average value of $${avgValue.toLocaleString(undefined, { maximumFractionDigits: 0 })} per entry. Key peaks and valleys indicate seasonal patterns that warrant further investigation.`,
                    aiGenerated: true
                }
            },
            {
                id: generateId(),
                type: 'heading',
                order: 7,
                content: {
                    level: 2,
                    text: 'Data Overview'
                }
            },
            {
                id: generateId(),
                type: 'table',
                order: 8,
                content: {
                    columns: tableColumns,
                    rows: tableRows,
                    highlightRules: []
                }
            },
            {
                id: generateId(),
                type: 'summary',
                order: 9,
                content: {
                    keyPoints: [
                        `Dataset contains ${rows.length} records across ${columns.length} fields`,
                        `Primary metric total: $${totalRevenue.toLocaleString()}`,
                        `Average value per entry: $${avgValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                    ],
                    conclusion: 'The data analysis reveals consistent performance with opportunities for optimization in key areas. Further segmentation analysis is recommended.'
                }
            }
        ]
    };
}

// ============== AI REPORT GENERATOR ==============

async function generateAIReport(spreadsheetData, prompt) {
    if (!ai) {
        console.log('📝 Using mock report generator (no API key)');
        return generateMockReport(spreadsheetData, prompt);
    }

    const { columns, rows } = spreadsheetData;

    // Prepare data summary for AI
    const dataSummary = {
        columns: columns.map(c => ({ id: c.id, label: c.label, type: c.type })),
        sampleRows: rows.slice(0, 5),
        totalRows: rows.length
    };

    const systemPrompt = `You are a professional report generator. Generate a structured report based on the user's request and the provided spreadsheet data.

Data Summary:
${JSON.stringify(dataSummary, null, 2)}

User Request: "${prompt}"

Generate a report with the following JSON structure (respond with ONLY valid JSON):
{
  "title": "Report Title",
  "sections": [
    { "type": "heading", "level": 1, "text": "Section Title" },
    { "type": "paragraph", "text": "Analysis text..." },
    { "type": "insight", "title": "Metric Name", "metric": "$X,XXX", "change": 5.2, "changeType": "positive|negative|neutral" },
    { "type": "chart", "chartType": "area|bar|line", "title": "Chart Title" },
    { "type": "table", "columns": ["Col1", "Col2"], "rows": [["val1", "val2"]] },
    { "type": "summary", "keyPoints": ["Point 1", "Point 2"], "conclusion": "Final thoughts..." }
  ]
}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: systemPrompt
        });

        const text = response.text;
        if (text) {
            // Try to extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);

                // Transform to our format
                const report = {
                    _id: generateId(),
                    title: parsed.title || 'AI Generated Report',
                    status: 'completed',
                    spreadsheetId: spreadsheetData._id || 'unknown',
                    prompt: prompt,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    sections: parsed.sections.map((section, index) => ({
                        id: generateId(),
                        type: section.type,
                        order: index + 1,
                        content: section
                    }))
                };

                return report;
            }
        }
    } catch (error) {
        console.error('AI Report generation error:', error.message);
    }

    // Fallback to mock
    return generateMockReport(spreadsheetData, prompt);
}

// ============== API ENDPOINTS ==============

/**
 * POST /api/reports/generate
 * Generate a new report from spreadsheet data
 */
router.post('/generate', async (req, res) => {
    const { spreadsheetId, spreadsheetData, prompt, options = {} } = req.body;

    if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!spreadsheetData && !spreadsheetId) {
        return res.status(400).json({ error: 'Either spreadsheetData or spreadsheetId is required' });
    }

    console.log(`🔮 Generating report: "${prompt}"`);

    try {
        const report = await generateAIReport(spreadsheetData, prompt);
        reports.push(report);

        console.log(`✅ Report generated: ${report.title} (${report.sections.length} sections)`);
        res.status(201).json(report);
    } catch (error) {
        console.error('Report generation failed:', error);
        res.status(500).json({ error: 'Failed to generate report' });
    }
});

/**
 * GET /api/reports
 * List all reports
 */
router.get('/', (req, res) => {
    const list = reports.map(r => ({
        _id: r._id,
        title: r.title,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt
    }));
    res.json(list);
});

/**
 * GET /api/reports/:id
 * Get a single report
 */
router.get('/:id', (req, res) => {
    const report = reports.find(r => r._id === req.params.id);
    if (!report) {
        return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
});

/**
 * PATCH /api/reports/:id/sections/:sectionId
 * Update a section's content
 */
router.patch('/:id/sections/:sectionId', (req, res) => {
    const report = reports.find(r => r._id === req.params.id);
    if (!report) {
        return res.status(404).json({ error: 'Report not found' });
    }

    const section = report.sections.find(s => s.id === req.params.sectionId);
    if (!section) {
        return res.status(404).json({ error: 'Section not found' });
    }

    section.content = { ...section.content, ...req.body.content };
    report.updatedAt = new Date().toISOString();

    console.log(`✏️ Updated section ${section.id} in report ${report._id}`);
    res.json(section);
});

/**
 * POST /api/reports/:id/sections
 * Add a new section
 */
router.post('/:id/sections', (req, res) => {
    const report = reports.find(r => r._id === req.params.id);
    if (!report) {
        return res.status(404).json({ error: 'Report not found' });
    }

    const { type, content, order } = req.body;
    const newSection = {
        id: generateId(),
        type: type || 'paragraph',
        order: order || report.sections.length + 1,
        content: content || {}
    };

    report.sections.push(newSection);
    report.updatedAt = new Date().toISOString();

    console.log(`➕ Added section to report ${report._id}`);
    res.status(201).json(newSection);
});

/**
 * DELETE /api/reports/:id/sections/:sectionId
 * Delete a section
 */
router.delete('/:id/sections/:sectionId', (req, res) => {
    const report = reports.find(r => r._id === req.params.id);
    if (!report) {
        return res.status(404).json({ error: 'Report not found' });
    }

    const initialLength = report.sections.length;
    report.sections = report.sections.filter(s => s.id !== req.params.sectionId);

    if (report.sections.length === initialLength) {
        return res.status(404).json({ error: 'Section not found' });
    }

    report.updatedAt = new Date().toISOString();
    console.log(`🗑️ Deleted section from report ${report._id}`);
    res.json({ success: true });
});

/**
 * DELETE /api/reports/:id
 * Delete a report
 */
router.delete('/:id', (req, res) => {
    const index = reports.findIndex(r => r._id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Report not found' });
    }

    reports.splice(index, 1);
    console.log(`🗑️ Deleted report ${req.params.id}`);
    res.json({ success: true });
});

export default router;
