/**
 * API Service - Frontend to Backend Communication
 * 
 * Base URL defaults to localhost:3001 for development
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Types
export interface ColumnDef {
    id: string;
    label: string;
    type: 'string' | 'number' | 'currency' | 'percent';
    is_computed?: boolean;
    formula?: string;
    width?: string;
    align?: 'left' | 'right' | 'center';
}

export interface RowData {
    id: string;
    [key: string]: any;
}

export interface SpreadsheetData {
    _id?: string;
    name: string;
    columns: ColumnDef[];
    rows: RowData[];
    createdAt?: string;
    updatedAt?: string;
}

export interface Intent {
    action: string;
    payload: any;
    confidence?: number;
}

// ============== Spreadsheet API ==============

/**
 * Fetch all spreadsheets (list view)
 */
export async function listSpreadsheets(): Promise<SpreadsheetData[]> {
    const res = await fetch(`${API_BASE}/spreadsheets`);
    if (!res.ok) throw new Error('Failed to fetch spreadsheets');
    return res.json();
}

/**
 * Fetch a single spreadsheet by ID
 */
export async function getSpreadsheet(id: string): Promise<SpreadsheetData> {
    const res = await fetch(`${API_BASE}/spreadsheets/${id}`);
    if (!res.ok) throw new Error('Failed to fetch spreadsheet');
    return res.json();
}

/**
 * Create a new spreadsheet
 */
export async function createSpreadsheet(data?: Partial<SpreadsheetData>): Promise<SpreadsheetData> {
    const res = await fetch(`${API_BASE}/spreadsheets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data || {})
    });
    if (!res.ok) throw new Error('Failed to create spreadsheet');
    return res.json();
}

/**
 * Update entire spreadsheet
 */
export async function updateSpreadsheet(id: string, data: Partial<SpreadsheetData>): Promise<SpreadsheetData> {
    const res = await fetch(`${API_BASE}/spreadsheets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update spreadsheet');
    return res.json();
}

/**
 * Update a single cell
 */
export async function updateCell(spreadsheetId: string, rowId: string, columnId: string, value: any): Promise<void> {
    const res = await fetch(`${API_BASE}/spreadsheets/${spreadsheetId}/cell`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rowId, columnId, value })
    });
    if (!res.ok) throw new Error('Failed to update cell');
}

/**
 * Add a new row
 */
export async function addRow(spreadsheetId: string, values?: Record<string, any>): Promise<RowData> {
    const res = await fetch(`${API_BASE}/spreadsheets/${spreadsheetId}/rows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: values || {} })
    });
    if (!res.ok) throw new Error('Failed to add row');
    return res.json();
}

/**
 * Delete a row
 */
export async function deleteRow(spreadsheetId: string, rowId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/spreadsheets/${spreadsheetId}/rows/${rowId}`, {
        method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete row');
}

/**
 * Add a new column
 */
export async function addColumn(spreadsheetId: string, label?: string, type?: string): Promise<ColumnDef> {
    const res = await fetch(`${API_BASE}/spreadsheets/${spreadsheetId}/columns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, type })
    });
    if (!res.ok) throw new Error('Failed to add column');
    return res.json();
}

/**
 * Delete a spreadsheet
 */
export async function deleteSpreadsheet(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/spreadsheets/${id}`, {
        method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete spreadsheet');
}

// ============== AI API ==============

/**
 * Interpret a natural language command
 */
export async function interpretCommand(command: string, columns: ColumnDef[]): Promise<Intent> {
    const res = await fetch(`${API_BASE}/ai/interpret`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, columns })
    });
    if (!res.ok) throw new Error('Failed to interpret command');
    return res.json();
}

// ============== Report Types ==============

export interface ReportSection {
    id: string;
    type: 'heading' | 'paragraph' | 'chart' | 'table' | 'insight' | 'summary';
    order: number;
    content: any;
}

export interface Report {
    _id: string;
    title: string;
    status: 'draft' | 'generating' | 'completed' | 'error';
    spreadsheetId?: string;
    prompt?: string;
    sections: ReportSection[];
    createdAt: string;
    updatedAt: string;
}

export interface GenerateReportOptions {
    includeCharts?: boolean;
    includeTables?: boolean;
    includeInsights?: boolean;
    language?: 'vi' | 'en';
}

// ============== Report API ==============

/**
 * Generate a new report from spreadsheet data
 */
export async function generateReport(
    spreadsheetData: SpreadsheetData,
    prompt: string,
    options?: GenerateReportOptions
): Promise<Report> {
    const res = await fetch(`${API_BASE}/reports/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spreadsheetData, prompt, options })
    });
    if (!res.ok) throw new Error('Failed to generate report');
    return res.json();
}

/**
 * List all reports
 */
export async function listReports(): Promise<Report[]> {
    const res = await fetch(`${API_BASE}/reports`);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
}

/**
 * Get a single report by ID
 */
export async function getReport(id: string): Promise<Report> {
    const res = await fetch(`${API_BASE}/reports/${id}`);
    if (!res.ok) throw new Error('Failed to fetch report');
    return res.json();
}

/**
 * Update a section's content
 */
export async function updateReportSection(
    reportId: string,
    sectionId: string,
    content: any
): Promise<ReportSection> {
    const res = await fetch(`${API_BASE}/reports/${reportId}/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
    });
    if (!res.ok) throw new Error('Failed to update section');
    return res.json();
}

/**
 * Add a new section to a report
 */
export async function addReportSection(
    reportId: string,
    type: string,
    content: any,
    order?: number
): Promise<ReportSection> {
    const res = await fetch(`${API_BASE}/reports/${reportId}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, content, order })
    });
    if (!res.ok) throw new Error('Failed to add section');
    return res.json();
}

/**
 * Delete a section from a report
 */
export async function deleteReportSection(reportId: string, sectionId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/reports/${reportId}/sections/${sectionId}`, {
        method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete section');
}

/**
 * Delete a report
 */
export async function deleteReport(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/reports/${id}`, {
        method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete report');
}
