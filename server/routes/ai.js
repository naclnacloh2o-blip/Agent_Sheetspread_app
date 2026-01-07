import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY || '';
let ai = null;

if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    ai = new GoogleGenAI({ apiKey });
}

/**
 * POST /api/ai/interpret
 * Interpret natural language command for spreadsheet actions
 * Body: { command: string, columns: ColumnDef[] }
 */
router.post('/interpret', async (req, res) => {
    const { command, columns } = req.body;

    if (!command) {
        return res.status(400).json({ error: 'Command is required' });
    }

    // If no API key, use mock interpretation
    if (!ai) {
        console.warn('⚠️ Gemini API Key not configured. Using mock interpreter.');
        const mockIntent = mockInterpret(command);
        return res.json(mockIntent);
    }

    const prompt = `
    You are an AI interpreter for a Spreadsheet App.
    User Command: "${command}"
    Current Columns: ${JSON.stringify(columns?.map(c => ({ id: c.id, label: c.label })) || [])}

    Map the user command to one of these actions:
    - CREATE_COLUMN (needs column_name, formula)
    - ADD_ROW (needs values object matching column IDs)
    - DELETE_ROW (needs row_id)
    - UPDATE_COLUMN (needs column_id, new_label)
    - DELETE_COLUMN (needs column_id)
    - SORT (needs column_id, order: 'asc' or 'desc')
    - FILTER (needs column_id, operator, value)
    - UNKNOWN

    Output strict JSON matching this schema:
    {
      "action": "ACTION_NAME",
      "payload": { ...args },
      "confidence": 0.0-1.0
    }
  `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        action: { type: Type.STRING },
                        payload: { type: Type.OBJECT },
                        confidence: { type: Type.NUMBER }
                    }
                }
            }
        });

        const text = response.text;
        if (text) {
            const intent = JSON.parse(text);
            return res.json(intent);
        }

        res.json({ action: 'UNKNOWN', payload: {}, confidence: 0 });
    } catch (error) {
        console.error('Gemini API Error:', error.message);
        // Fallback to mock
        const mockIntent = mockInterpret(command);
        res.json(mockIntent);
    }
});

/**
 * Mock interpreter when API key is not available
 */
function mockInterpret(command) {
    const lower = command.toLowerCase();

    // Add row patterns
    if (lower.includes('add') && lower.includes('row')) {
        return {
            action: 'ADD_ROW',
            payload: { values: {} },
            confidence: 0.8
        };
    }

    // Delete row patterns
    if ((lower.includes('delete') || lower.includes('remove')) && lower.includes('row')) {
        // Try to extract row number
        const match = lower.match(/row\s*(\d+)/);
        const rowId = match ? match[1] : '1';
        return {
            action: 'DELETE_ROW',
            payload: { row_id: rowId },
            confidence: 0.7
        };
    }

    // Sort patterns
    if (lower.includes('sort')) {
        const order = lower.includes('desc') || lower.includes('high') ? 'desc' : 'asc';
        return {
            action: 'SORT',
            payload: { column_id: 'C', order },
            confidence: 0.7
        };
    }

    // Add column patterns
    if (lower.includes('add') && lower.includes('column')) {
        return {
            action: 'CREATE_COLUMN',
            payload: { column_name: 'New Column', type: 'string' },
            confidence: 0.7
        };
    }

    return {
        action: 'UNKNOWN',
        payload: {},
        confidence: 0.3
    };
}

export default router;
