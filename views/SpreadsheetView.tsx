import React, { useState, useCallback } from 'react';
import { ColumnDef, RowData, IntentAction } from '../types';
import AIBar from '../components/AIBar';
import * as api from '../services/apiService';

interface SpreadsheetViewProps {
  data: { rows: RowData[], columns: ColumnDef[] };
  spreadsheetId: string | null;
  onUpdateData: (newData: { rows: RowData[], columns: ColumnDef[] }) => void;
  onCellUpdate: (rowId: string, columnId: string, value: any) => void;
  onAddRow: (values?: Record<string, any>) => void;
  onDeleteRow: (rowId: string) => void;
  onAddColumn: (label?: string, type?: string) => void;
}

const SpreadsheetView: React.FC<SpreadsheetViewProps> = ({
  data,
  spreadsheetId,
  onUpdateData,
  onCellUpdate,
  onAddRow,
  onDeleteRow,
  onAddColumn
}) => {
  const { rows, columns } = data;
  const [selectedCell, setSelectedCell] = useState<{ r: string, c: string } | null>(null);
  const [editingCell, setEditingCell] = useState<{ r: string, c: string } | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, rowId: string } | null>(null);

  // Start editing a cell
  const handleStartEdit = (rowId: string, columnId: string, currentValue: any) => {
    setEditingCell({ r: rowId, c: columnId });
    setEditValue(String(currentValue ?? ''));
  };

  // Finish editing and save
  const handleFinishEdit = () => {
    if (editingCell) {
      const column = columns.find(c => c.id === editingCell.c);
      let finalValue: any = editValue;

      // Parse value based on column type
      if (column?.type === 'number' || column?.type === 'currency' || column?.type === 'percent') {
        // Remove currency symbols and parse as number
        const parsed = parseFloat(editValue.replace(/[$,%]/g, ''));
        finalValue = isNaN(parsed) ? 0 : parsed;
      }

      onCellUpdate(editingCell.r, editingCell.c, finalValue);
      setEditingCell(null);
      setEditValue('');
    }
  };

  // Handle keyboard in edit mode
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleFinishEdit();
    } else if (e.key === 'Escape') {
      setEditingCell(null);
      setEditValue('');
    }
  };

  // AI Intent Handler
  const handleAIIntent = async (intent: any) => {
    switch (intent.action) {
      case IntentAction.ADD_ROW:
      case 'ADD_ROW':
        onAddRow(intent.payload?.values);
        break;
      case IntentAction.DELETE_ROW:
      case 'DELETE_ROW':
        if (intent.payload?.row_id) {
          onDeleteRow(intent.payload.row_id);
        }
        break;
      case IntentAction.CREATE_COLUMN:
      case 'CREATE_COLUMN':
        onAddColumn(intent.payload?.column_name, intent.payload?.type);
        break;
      case IntentAction.SORT:
      case 'SORT':
        // Sort rows by column
        const sortedRows = [...rows].sort((a, b) => {
          const aVal = a[intent.payload?.column_id] ?? 0;
          const bVal = b[intent.payload?.column_id] ?? 0;
          const order = intent.payload?.order === 'desc' ? -1 : 1;
          return (aVal > bVal ? 1 : -1) * order;
        });
        onUpdateData({ columns, rows: sortedRows });
        break;
      default:
        console.log('Unknown intent:', intent);
    }
  };

  // Context menu for rows
  const handleRowContextMenu = (e: React.MouseEvent, rowId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, rowId });
  };

  const handleDeleteRowFromMenu = () => {
    if (contextMenu) {
      onDeleteRow(contextMenu.rowId);
      setContextMenu(null);
    }
  };

  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

  return (
    <div className="flex-1 relative w-full px-2 pt-2 pb-0 overflow-hidden flex flex-col bg-[#111c21]">
      {/* Close context menu on click outside */}
      {contextMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 min-w-[150px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            onClick={handleDeleteRowFromMenu}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            Delete Row
          </button>
        </div>
      )}

      <div className="bg-poetic-paper text-poetic-ink w-full h-full rounded-t-2xl shadow-2xl flex flex-col overflow-hidden relative">

        {/* Toolbar */}
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 shrink-0 bg-[#fbfbf9] z-20 relative">
          <button className="flex items-center gap-2 text-gray-500 hover:text-poetic-ink transition-colors rounded-lg px-2 py-1.5 hover:bg-gray-100/50 group active:scale-95 duration-200">
            <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">upload_file</span>
            <span className="text-xs font-medium tracking-wide">Upload File</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAddRow()}
              aria-label="Add Row"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-gray-500 hover:text-poetic-teal-dark hover:bg-poetic-teal/20 rounded-lg transition-all group active:scale-95 duration-200"
            >
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] group-hover:scale-105 transition-transform">table_rows</span>
                <span className="material-symbols-outlined text-[12px] absolute -top-1.5 -right-1.5 bg-[#fbfbf9] rounded-full text-poetic-teal-dark font-bold shadow-sm">add</span>
              </div>
              <span className="text-xs font-medium tracking-wide">Row</span>
            </button>
            <div className="w-px h-5 bg-gray-200/80"></div>
            <button
              onClick={() => onAddColumn()}
              aria-label="Add Column"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-gray-500 hover:text-poetic-teal-dark hover:bg-poetic-teal/20 rounded-lg transition-all group active:scale-95 duration-200"
            >
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] group-hover:scale-105 transition-transform">view_column</span>
                <span className="material-symbols-outlined text-[12px] absolute -top-1.5 -right-1.5 bg-[#fbfbf9] rounded-full text-poetic-teal-dark font-bold shadow-sm">add</span>
              </div>
              <span className="text-xs font-medium tracking-wide">Column</span>
            </button>
          </div>
        </div>

        {/* Formula Bar */}
        <div className="h-10 border-b border-gray-200 flex items-center px-4 gap-2 shrink-0 bg-[#ebebea]">
          <div className="text-[10px] font-bold text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-300">fx</div>
          <div className="text-xs text-gray-700 font-mono truncate flex-1">
            {selectedCell ? `${selectedCell.c}${selectedCell.r}` : 'Select a cell'}
          </div>
        </div>

        {/* Grid Container */}
        <div className="overflow-auto flex-1 w-full relative touch-pan-x touch-pan-y no-scrollbar" id="grid-container">
          <table className="w-full border-collapse min-w-[600px] text-sm">
            <thead className="sticky top-0 z-20 bg-[#ebebea] text-poetic-teal-dark font-bold text-xs tracking-wide shadow-sm">
              <tr>
                <th className="sticky left-0 top-0 z-30 w-10 bg-[#e0e0de] border-r border-b border-gray-300"></th>
                {columns.map((col) => (
                  <th
                    key={col.id}
                    className={`h-8 border-b border-r border-gray-300 px-2 min-w-[${col.width}] text-${col.align} ${col.is_computed ? 'bg-poetic-teal/50 text-teal-700' : ''}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      {col.label}
                      {col.is_computed
                        ? <span className="material-symbols-outlined text-[12px] opacity-50">auto_awesome</span>
                        : <span className="material-symbols-outlined text-[12px] opacity-30">arrow_drop_down</span>
                      }
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-poetic-ink bg-white">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="group hover:bg-gray-50"
                  onContextMenu={(e) => handleRowContextMenu(e, row.id)}
                >
                  <td className="sticky left-0 z-10 w-10 bg-[#ebebea] text-center text-xs font-semibold text-gray-500 border-r border-b border-gray-200">
                    {row.id}
                  </td>
                  {columns.map((col) => {
                    const isSelected = selectedCell?.r === row.id && selectedCell?.c === col.id;
                    const isEditing = editingCell?.r === row.id && editingCell?.c === col.id;
                    const isComputed = col.is_computed;
                    let content = row[col.id];

                    if (!isEditing && col.type === 'currency' && typeof content === 'number') {
                      content = formatCurrency(content);
                    }

                    return (
                      <td
                        key={`${row.id}-${col.id}`}
                        onClick={() => setSelectedCell({ r: row.id, c: col.id })}
                        onDoubleClick={() => !isComputed && handleStartEdit(row.id, col.id, row[col.id])}
                        className={`
                          h-10 border-r border-b border-gray-200 px-3 
                          ${col.type === 'number' || col.type === 'currency' ? 'text-right font-mono' : ''}
                          ${isComputed ? 'font-medium text-teal-700 bg-poetic-teal/30' : 'bg-white'}
                          ${isSelected ? 'relative outline outline-2 outline-primary z-10' : ''}
                          ${!isComputed ? 'cursor-text' : 'cursor-default'}
                        `}
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={handleFinishEdit}
                            onKeyDown={handleKeyDown}
                            autoFocus
                            className={`
                              w-full h-full bg-transparent outline-none border-none p-0
                              ${col.type === 'number' || col.type === 'currency' ? 'text-right' : ''}
                            `}
                          />
                        ) : (
                          content
                        )}
                        {isSelected && !isEditing && (
                          <div className="absolute -bottom-1.5 -right-1.5 size-3 bg-primary rounded-full z-20 border border-white shadow-sm"></div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="h-32 w-full bg-[#f5f5f0]"></div>
        </div>

        {/* Fade Overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#f5f5f0] to-transparent pointer-events-none z-10"></div>
      </div>

      {/* Floating AI Bar */}
      <div className="px-4 pb-2 pt-4 shrink-0 z-20 w-full max-w-lg mx-auto bg-[#111c21]">
        <AIBar variant="spreadsheet" columns={columns} onIntent={handleAIIntent} />
      </div>
    </div>
  );
};

export default SpreadsheetView;
