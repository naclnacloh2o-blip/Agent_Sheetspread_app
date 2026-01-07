import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import HomeView from './views/HomeView';
import SpreadsheetView from './views/SpreadsheetView';
import ChartView from './views/ChartView';
import SettingsView from './views/SettingsView';
import ReportView from './views/ReportView';
import BottomNav from './components/BottomNav';
import { INITIAL_COLUMNS, INITIAL_ROWS } from './constants';
import { ColumnDef, RowData } from './types';
import * as api from './services/apiService';

interface AppState {
  spreadsheetId: string | null;
  name: string;
  columns: ColumnDef[];
  rows: RowData[];
  loading: boolean;
  error: string | null;
}

const AppContent: React.FC = () => {
  const [state, setState] = useState<AppState>({
    spreadsheetId: null,
    name: 'Quarterly_Revenue.csv',
    columns: INITIAL_COLUMNS,
    rows: INITIAL_ROWS,
    loading: false,
    error: null
  });

  const location = useLocation();
  const navigate = useNavigate();

  // Load or create spreadsheet on mount
  useEffect(() => {
    const initSpreadsheet = async () => {
      setState(prev => ({ ...prev, loading: true }));
      try {
        // Check for existing spreadsheets
        const list = await api.listSpreadsheets();

        if (list.length > 0) {
          // Load the most recent spreadsheet
          const spreadsheet = await api.getSpreadsheet(list[0]._id!);
          setState(prev => ({
            ...prev,
            spreadsheetId: spreadsheet._id!,
            name: spreadsheet.name,
            columns: spreadsheet.columns,
            rows: spreadsheet.rows,
            loading: false
          }));
        } else {
          // No spreadsheets exist, will create one when user goes to spreadsheet view
          setState(prev => ({ ...prev, loading: false }));
        }
      } catch (err) {
        console.warn('Backend not available, using local state:', err);
        setState(prev => ({ ...prev, loading: false, error: null }));
      }
    };

    initSpreadsheet();
  }, []);

  // Create new spreadsheet
  const handleCreateSpreadsheet = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      const spreadsheet = await api.createSpreadsheet({ name: 'Untitled Spreadsheet' });
      setState(prev => ({
        ...prev,
        spreadsheetId: spreadsheet._id!,
        name: spreadsheet.name,
        columns: spreadsheet.columns || INITIAL_COLUMNS,
        rows: spreadsheet.rows || INITIAL_ROWS,
        loading: false
      }));
      navigate('/spreadsheet');
    } catch (err) {
      console.warn('Backend not available, using local state');
      setState(prev => ({ ...prev, loading: false }));
      navigate('/spreadsheet');
    }
  }, [navigate]);

  // Update data (syncs with backend if connected)
  const handleUpdateData = useCallback(async (newData: { columns: ColumnDef[], rows: RowData[] }) => {
    setState(prev => ({ ...prev, columns: newData.columns, rows: newData.rows }));

    // Sync to backend if we have a spreadsheet ID
    if (state.spreadsheetId) {
      try {
        await api.updateSpreadsheet(state.spreadsheetId, newData);
      } catch (err) {
        console.warn('Failed to sync with backend:', err);
      }
    }
  }, [state.spreadsheetId]);

  // Update single cell
  const handleCellUpdate = useCallback(async (rowId: string, columnId: string, value: any) => {
    // Optimistic update
    setState(prev => ({
      ...prev,
      rows: prev.rows.map(row =>
        row.id === rowId ? { ...row, [columnId]: value } : row
      )
    }));

    // Sync to backend
    if (state.spreadsheetId) {
      try {
        await api.updateCell(state.spreadsheetId, rowId, columnId, value);
      } catch (err) {
        console.warn('Failed to sync cell update:', err);
      }
    }
  }, [state.spreadsheetId]);

  // Add row
  const handleAddRow = useCallback(async (values?: Record<string, any>) => {
    const newId = (state.rows.length + 1).toString();
    const newRow: RowData = { id: newId, ...values };

    // Optimistic update
    setState(prev => ({
      ...prev,
      rows: [...prev.rows, newRow]
    }));

    // Sync to backend
    if (state.spreadsheetId) {
      try {
        const created = await api.addRow(state.spreadsheetId, values);
        // Update with server-assigned ID if different
        if (created.id !== newId) {
          setState(prev => ({
            ...prev,
            rows: prev.rows.map(row =>
              row.id === newId ? { ...row, id: created.id } : row
            )
          }));
        }
      } catch (err) {
        console.warn('Failed to add row to backend:', err);
      }
    }
  }, [state.spreadsheetId, state.rows.length]);

  // Delete row
  const handleDeleteRow = useCallback(async (rowId: string) => {
    setState(prev => ({
      ...prev,
      rows: prev.rows.filter(row => row.id !== rowId)
    }));

    if (state.spreadsheetId) {
      try {
        await api.deleteRow(state.spreadsheetId, rowId);
      } catch (err) {
        console.warn('Failed to delete row from backend:', err);
      }
    }
  }, [state.spreadsheetId]);

  // Add column
  const handleAddColumn = useCallback(async (label?: string, type?: string) => {
    const lastCol = state.columns[state.columns.length - 1];
    const nextId = String.fromCharCode(lastCol.id.charCodeAt(0) + 1);
    const newColumn: ColumnDef = {
      id: nextId,
      label: label || `Column ${nextId}`,
      type: (type as any) || 'string',
      width: '100px',
      align: type === 'number' || type === 'currency' ? 'right' : 'left'
    };

    setState(prev => ({
      ...prev,
      columns: [...prev.columns, newColumn]
    }));

    if (state.spreadsheetId) {
      try {
        await api.addColumn(state.spreadsheetId, label, type);
      } catch (err) {
        console.warn('Failed to add column to backend:', err);
      }
    }
  }, [state.spreadsheetId, state.columns]);

  const isHome = location.pathname === '/';

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background-light dark:bg-background-dark">
      <Routes>
        <Route path="/" element={<HomeView onCreateSpreadsheet={handleCreateSpreadsheet} />} />
        <Route
          path="/spreadsheet"
          element={
            <>
              {/* Spreadsheet Header */}
              <header className="flex items-center justify-between p-4 pb-2 z-30 shrink-0 bg-[#111c21] text-white">
                <button
                  onClick={() => navigate('/')}
                  className="text-white/80 hover:text-white transition-colors flex size-10 items-center justify-center rounded-full hover:bg-white/10 active:bg-white/20"
                >
                  <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                </button>
                <div className="flex flex-col items-center flex-1">
                  <h2 className="text-white text-base font-bold leading-tight tracking-tight">{state.name}</h2>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className={`size-1.5 rounded-full ${state.spreadsheetId ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                    <span className="text-xs text-white/60 font-medium">
                      {state.spreadsheetId ? 'Synced' : 'Local'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-1">
                  <button className="text-white/80 hover:text-white transition-colors flex size-10 items-center justify-center rounded-full hover:bg-white/10 active:bg-white/20">
                    <span className="material-symbols-outlined text-[24px]">undo</span>
                  </button>
                  <button className="text-white/80 hover:text-white transition-colors flex size-10 items-center justify-center rounded-full hover:bg-white/10 active:bg-white/20">
                    <span className="material-symbols-outlined text-[24px]">share</span>
                  </button>
                </div>
              </header>

              <SpreadsheetView
                data={{ columns: state.columns, rows: state.rows }}
                spreadsheetId={state.spreadsheetId}
                onUpdateData={handleUpdateData}
                onCellUpdate={handleCellUpdate}
                onAddRow={handleAddRow}
                onDeleteRow={handleDeleteRow}
                onAddColumn={handleAddColumn}
              />
            </>
          }
        />
        <Route
          path="/chart"
          element={
            <ChartView
              columns={state.columns}
              rows={state.rows}
            />
          }
        />
        <Route path="/settings" element={<SettingsView />} />
        <Route
          path="/report"
          element={
            <ReportView
              columns={state.columns}
              rows={state.rows}
            />
          }
        />
      </Routes>

      <BottomNav />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
