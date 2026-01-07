import mongoose from 'mongoose';

/**
 * Spreadsheet Schema
 * 
 * Structure:
 * - name: Display name of the spreadsheet
 * - columns: Array of column definitions (id, label, type, formula)
 * - rows: Array of row data (id + dynamic values stored as Map)
 */
const spreadsheetSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        default: 'Untitled Spreadsheet'
    },
    columns: [{
        id: { type: String, required: true },        // e.g., 'A', 'B', 'C'
        label: { type: String, required: true },     // e.g., 'Date', 'Revenue'
        type: {
            type: String,
            enum: ['string', 'number', 'currency', 'percent'],
            default: 'string'
        },
        is_computed: { type: Boolean, default: false },
        formula: { type: String, default: null },
        width: { type: String, default: '120px' },
        align: {
            type: String,
            enum: ['left', 'right', 'center'],
            default: 'left'
        }
    }],
    rows: [{
        id: { type: String, required: true },
        // Dynamic values - using Mixed type for flexibility
        // Shape: { A: 'value', B: 123, C: '$500' }
        values: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        }
    }]
}, {
    timestamps: true  // Adds createdAt and updatedAt
});

// Index for faster queries
spreadsheetSchema.index({ name: 1 });

const Spreadsheet = mongoose.model('Spreadsheet', spreadsheetSchema);

export default Spreadsheet;
