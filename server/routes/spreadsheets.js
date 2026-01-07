import express from 'express';

const router = express.Router();

// ============== IN-MEMORY STORAGE ==============
// Data stored here - will reset when server restarts
// Perfect for prototype/demo purposes

const DEFAULT_COLUMNS = [
    { id: 'A', label: 'Date', type: 'string', width: '100px', align: 'left' },
    { id: 'B', label: 'Product', type: 'string', width: '140px', align: 'left' },
    { id: 'C', label: 'Q1', type: 'currency', width: '100px', align: 'right' },
    { id: 'D', label: 'Q2', type: 'currency', width: '100px', align: 'right' },
    { id: 'E', label: 'Forecast', type: 'currency', is_computed: true, formula: 'AI_PREDICT(D)', width: '100px', align: 'right' }
];

const DEFAULT_ROWS = [
    { id: '1', A: '2023-01-15', B: 'Widget A', C: 12500, D: 14200, E: 15800 },
    { id: '2', A: '2023-02-20', B: 'Widget B', C: 8300, D: 9100, E: 10200 },
    { id: '3', A: '2023-03-10', B: 'Gadget X', C: 22100, D: 21500, E: 23000 },
    { id: '4', A: '2023-04-05', B: 'Gadget Y', C: 15700, D: 17800, E: 19500 },
    { id: '5', A: '2023-05-22', B: 'Service Pro', C: 31000, D: 35500, E: 38200 }
];

// In-memory database
let spreadsheets = [
    {
        _id: 'default-spreadsheet',
        name: 'Quarterly_Revenue.csv',
        columns: [...DEFAULT_COLUMNS],
        rows: [...DEFAULT_ROWS],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];

// Helper to generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// ============== API ENDPOINTS ==============

/**
 * GET /api/spreadsheets
 * List all spreadsheets
 */
router.get('/', (req, res) => {
    const list = spreadsheets.map(s => ({
        _id: s._id,
        name: s.name,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt
    }));
    res.json(list);
});

/**
 * GET /api/spreadsheets/:id
 * Get a single spreadsheet
 */
router.get('/:id', (req, res) => {
    const spreadsheet = spreadsheets.find(s => s._id === req.params.id);
    if (!spreadsheet) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }
    res.json(spreadsheet);
});

/**
 * POST /api/spreadsheets
 * Create a new spreadsheet
 */
router.post('/', (req, res) => {
    const { name, columns, rows } = req.body;

    const newSpreadsheet = {
        _id: generateId(),
        name: name || 'Untitled Spreadsheet',
        columns: columns || [...DEFAULT_COLUMNS],
        rows: rows || [...DEFAULT_ROWS],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    spreadsheets.push(newSpreadsheet);
    console.log(`📄 Created spreadsheet: ${newSpreadsheet.name}`);
    res.status(201).json(newSpreadsheet);
});

/**
 * PUT /api/spreadsheets/:id
 * Update a spreadsheet
 */
router.put('/:id', (req, res) => {
    const index = spreadsheets.findIndex(s => s._id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }

    const { name, columns, rows } = req.body;

    if (name !== undefined) spreadsheets[index].name = name;
    if (columns !== undefined) spreadsheets[index].columns = columns;
    if (rows !== undefined) spreadsheets[index].rows = rows;
    spreadsheets[index].updatedAt = new Date().toISOString();

    res.json(spreadsheets[index]);
});

/**
 * PATCH /api/spreadsheets/:id/cell
 * Update a single cell
 */
router.patch('/:id/cell', (req, res) => {
    const spreadsheet = spreadsheets.find(s => s._id === req.params.id);
    if (!spreadsheet) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }

    const { rowId, columnId, value } = req.body;
    const row = spreadsheet.rows.find(r => r.id === rowId);

    if (!row) {
        return res.status(404).json({ error: 'Row not found' });
    }

    row[columnId] = value;
    spreadsheet.updatedAt = new Date().toISOString();

    console.log(`✏️ Updated cell [${rowId}, ${columnId}] = ${value}`);
    res.json({ success: true, rowId, columnId, value });
});

/**
 * POST /api/spreadsheets/:id/rows
 * Add a new row
 */
router.post('/:id/rows', (req, res) => {
    const spreadsheet = spreadsheets.find(s => s._id === req.params.id);
    if (!spreadsheet) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }

    const newId = (spreadsheet.rows.length + 1).toString();
    const newRow = {
        id: newId,
        ...req.body.values
    };

    spreadsheet.rows.push(newRow);
    spreadsheet.updatedAt = new Date().toISOString();

    console.log(`➕ Added row ${newId}`);
    res.status(201).json(newRow);
});

/**
 * DELETE /api/spreadsheets/:id/rows/:rowId
 * Delete a row
 */
router.delete('/:id/rows/:rowId', (req, res) => {
    const spreadsheet = spreadsheets.find(s => s._id === req.params.id);
    if (!spreadsheet) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }

    const initialLength = spreadsheet.rows.length;
    spreadsheet.rows = spreadsheet.rows.filter(r => r.id !== req.params.rowId);

    if (spreadsheet.rows.length === initialLength) {
        return res.status(404).json({ error: 'Row not found' });
    }

    spreadsheet.updatedAt = new Date().toISOString();
    console.log(`🗑️ Deleted row ${req.params.rowId}`);
    res.json({ success: true, deletedRowId: req.params.rowId });
});

/**
 * POST /api/spreadsheets/:id/columns
 * Add a new column
 */
router.post('/:id/columns', (req, res) => {
    const spreadsheet = spreadsheets.find(s => s._id === req.params.id);
    if (!spreadsheet) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }

    const { label, type = 'string' } = req.body;
    const lastCol = spreadsheet.columns[spreadsheet.columns.length - 1];
    const nextId = String.fromCharCode(lastCol.id.charCodeAt(0) + 1);

    const newColumn = {
        id: nextId,
        label: label || `Column ${nextId}`,
        type,
        width: '100px',
        align: type === 'number' || type === 'currency' ? 'right' : 'left'
    };

    spreadsheet.columns.push(newColumn);
    spreadsheet.updatedAt = new Date().toISOString();

    console.log(`📊 Added column ${nextId}: ${newColumn.label}`);
    res.status(201).json(newColumn);
});

/**
 * DELETE /api/spreadsheets/:id
 * Delete a spreadsheet
 */
router.delete('/:id', (req, res) => {
    const index = spreadsheets.findIndex(s => s._id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Spreadsheet not found' });
    }

    spreadsheets.splice(index, 1);
    console.log(`🗑️ Deleted spreadsheet ${req.params.id}`);
    res.json({ success: true, deletedId: req.params.id });
});

export default router;
