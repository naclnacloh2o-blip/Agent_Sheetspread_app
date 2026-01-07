import { ColumnDef, RowData } from "./types";

export const INITIAL_COLUMNS: ColumnDef[] = [
  { id: 'A', label: 'Date', type: 'string', width: '100px', align: 'left' },
  { id: 'B', label: 'Category', type: 'string', width: '140px', align: 'left' },
  { id: 'C', label: 'Units', type: 'number', width: '100px', align: 'right' },
  { id: 'D', label: 'Revenue', type: 'currency', width: '100px', align: 'right' },
  { id: 'E', label: 'Forecast', type: 'currency', width: '140px', align: 'right', is_computed: true, formula: 'AI_PREDICT(D2:D14, "Linear")' },
];

export const INITIAL_ROWS: RowData[] = [
  { id: '1', A: '2023-10-01', B: 'Electronics', C: 150, D: 12000, E: 12500 },
  { id: '2', A: '2023-10-02', B: 'Home Goods', C: 85, D: 4250, E: 4400 },
  { id: '3', A: '2023-10-03', B: 'Apparel', C: 210, D: 8400, E: 8650 },
  { id: '4', A: '2023-10-04', B: 'Books', C: 45, D: 900, E: 940 },
  { id: '5', A: '2023-10-05', B: 'Electronics', C: 120, D: 9600, E: 9900 },
  { id: '6', A: '2023-10-06', B: 'Outdoor', C: 30, D: 3000, E: 3150 },
  { id: '7', A: '2023-10-07', B: 'Beauty', C: 65, D: 1950, E: 2050 },
  { id: '8', A: '2023-10-08', B: 'Toys', C: 92, D: 2300, E: 2410 },
  { id: '9', A: '2023-10-09', B: 'Automotive', C: 15, D: 3750, E: 3900 },
  { id: '10', A: '2023-10-10', B: 'Services', C: 10, D: 5000, E: 5250 },
  { id: '11', A: '2023-10-11', B: 'Services', C: 10, D: 5000, E: 5250 },
  { id: '12', A: '2023-10-12', B: 'Services', C: 10, D: 5000, E: 5250 },
];

export const CHART_DATA = [
  { month: 'Jan', revenue: 70000 },
  { month: 'Feb', revenue: 105000 },
  { month: 'Mar', revenue: 84200 },
  { month: 'Apr', revenue: 124500 },
  { month: 'May', revenue: 95000 },
];
