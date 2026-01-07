export type ColumnType = 'number' | 'string' | 'currency' | 'percent';

export interface ColumnDef {
  id: string;
  label: string;
  type: ColumnType;
  is_computed?: boolean;
  formula?: string;
  width?: string;
  align?: 'left' | 'right' | 'center';
}

export interface RowData {
  id: string;
  [key: string]: any;
}

export enum IntentAction {
  CREATE_COLUMN = 'CREATE_COLUMN',
  UPDATE_COLUMN = 'UPDATE_COLUMN',
  DELETE_COLUMN = 'DELETE_COLUMN',
  ADD_ROW = 'ADD_ROW',
  DELETE_ROW = 'DELETE_ROW',
  AGGREGATE = 'AGGREGATE',
  FILTER = 'FILTER',
  SORT = 'SORT',
  UNKNOWN = 'UNKNOWN'
}

export interface Intent {
  action: IntentAction;
  payload: any;
  confidence?: number;
}

export interface SpreadsheetData {
  columns: ColumnDef[];
  rows: RowData[];
}
