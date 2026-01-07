import React, { useState, useMemo } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import AIBar from '../components/AIBar';
import { ColumnDef, RowData } from '../types';

interface ChartViewProps {
  columns: ColumnDef[];
  rows: RowData[];
}

const ChartView: React.FC<ChartViewProps> = ({ columns, rows }) => {
  const [chartType, setChartType] = useState<'Bar' | 'Line' | 'Area'>('Area');
  const [xAxisColumn, setXAxisColumn] = useState<string>('A'); // Default: Date
  const [yAxisColumn, setYAxisColumn] = useState<string>('D'); // Default: Revenue
  const [showXAxisDropdown, setShowXAxisDropdown] = useState(false);
  const [showYAxisDropdown, setShowYAxisDropdown] = useState(false);

  // Get numeric columns for Y-axis options
  const numericColumns = useMemo(() =>
    columns.filter(col => col.type === 'number' || col.type === 'currency' || col.type === 'percent'),
    [columns]
  );

  // Transform spreadsheet data to chart data
  const chartData = useMemo(() => {
    return rows.map(row => ({
      name: String(row[xAxisColumn] ?? row.id),
      value: Number(row[yAxisColumn]) || 0
    }));
  }, [rows, xAxisColumn, yAxisColumn]);

  // Calculate total and trend
  const { total, trend } = useMemo(() => {
    const values = chartData.map(d => d.value);
    const sum = values.reduce((a, b) => a + b, 0);
    const firstHalf = values.slice(0, Math.floor(values.length / 2)).reduce((a, b) => a + b, 0);
    const secondHalf = values.slice(Math.floor(values.length / 2)).reduce((a, b) => a + b, 0);
    const trendValue = firstHalf > 0 ? ((secondHalf - firstHalf) / firstHalf * 100) : 0;
    return { total: sum, trend: trendValue };
  }, [chartData]);

  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

  const getColumnLabel = (id: string) => columns.find(c => c.id === id)?.label || id;

  // Render chart based on type
  const renderChart = () => {
    const commonProps = {
      data: chartData,
    };

    const gradientDef = (
      <defs>
        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#17cfa1" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#17cfa1" stopOpacity={0} />
        </linearGradient>
      </defs>
    );

    const xAxisComponent = (
      <XAxis
        dataKey="name"
        axisLine={false}
        tickLine={false}
        tick={{ fill: '#4e9785', fontSize: 11, fontWeight: 600 }}
        dy={10}
        interval="preserveStartEnd"
      />
    );

    const yAxisComponent = (
      <YAxis
        axisLine={false}
        tickLine={false}
        tick={{ fill: '#4e9785', fontSize: 10 }}
        width={60}
        tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
      />
    );

    const tooltipComponent = (
      <Tooltip
        contentStyle={{ backgroundColor: '#11211d', borderRadius: '8px', border: 'none', color: '#fff' }}
        formatter={(value: number) => [formatCurrency(value), getColumnLabel(yAxisColumn)]}
        cursor={{ stroke: '#17cfa1', strokeWidth: 2, strokeDasharray: '5 5' }}
      />
    );

    switch (chartType) {
      case 'Bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3f3a" />
            {xAxisComponent}
            {yAxisComponent}
            {tooltipComponent}
            <Bar dataKey="value" fill="#17cfa1" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      case 'Line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3f3a" />
            {xAxisComponent}
            {yAxisComponent}
            {tooltipComponent}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#17cfa1"
              strokeWidth={3}
              dot={{ fill: '#17cfa1', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#fff', stroke: '#17cfa1', strokeWidth: 2 }}
            />
          </LineChart>
        );
      case 'Area':
      default:
        return (
          <AreaChart {...commonProps}>
            {gradientDef}
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3f3a" />
            {xAxisComponent}
            {yAxisComponent}
            {tooltipComponent}
            <Area
              type="monotone"
              dataKey="value"
              stroke="#17cfa1"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorValue)"
            />
          </AreaChart>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-y-auto no-scrollbar pb-24">
      {/* Header */}
      <header className="flex items-center px-4 py-4 justify-between sticky top-0 z-20 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md">
        <button className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-primary-chart/10 transition-colors text-text-main-light dark:text-text-main-dark">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-text-main-light dark:text-text-main-dark text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">
          {getColumnLabel(yAxisColumn)} by {getColumnLabel(xAxisColumn)}
        </h2>
        <div className="flex w-10 items-center justify-end">
          <button className="flex size-10 items-center justify-center rounded-full hover:bg-primary-chart/10 transition-colors text-text-main-light dark:text-text-main-dark">
            <span className="material-symbols-outlined">edit</span>
          </button>
        </div>
      </header>

      {/* Chart Type Selector */}
      <div className="flex px-4 py-2">
        <div className="flex h-12 flex-1 items-center justify-center rounded-xl bg-border-light dark:bg-border-dark p-1">
          {['Bar', 'Line', 'Area'].map((type) => (
            <label
              key={type}
              className="group flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-2 relative"
              onClick={() => setChartType(type as any)}
            >
              <input
                type="radio"
                name="chart-type"
                value={type}
                className="peer invisible w-0 absolute"
                checked={chartType === type}
                readOnly
              />
              <div className={`absolute inset-0 ${chartType === type ? 'bg-background-light dark:bg-background-dark shadow-sm' : 'bg-transparent'} rounded-lg transition-all duration-200`}></div>
              <span className={`relative z-10 text-sm font-bold leading-normal transition-colors ${chartType === type ? 'text-text-main-light dark:text-text-main-dark' : 'text-text-sub-light dark:text-text-sub-dark'}`}>{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="flex flex-col px-4 py-6">
        <div className="flex flex-col gap-1 mb-6">
          <p className="text-text-sub-light dark:text-text-sub-dark text-sm font-medium uppercase tracking-wider">
            {getColumnLabel(yAxisColumn)}
          </p>
          <div className="flex items-baseline gap-3">
            <p className="text-text-main-light dark:text-text-main-dark text-4xl font-bold leading-tight tracking-tight">
              {formatCurrency(total)}
            </p>
            <div className={`flex items-center gap-1 ${trend >= 0 ? 'bg-primary-chart/20' : 'bg-red-500/20'} px-2 py-0.5 rounded-full`}>
              <span className={`material-symbols-outlined ${trend >= 0 ? 'text-primary-chart' : 'text-red-500'} text-sm font-bold`}>
                {trend >= 0 ? 'trending_up' : 'trending_down'}
              </span>
              <p className={`${trend >= 0 ? 'text-primary-chart' : 'text-red-500'} text-xs font-bold leading-normal`}>
                {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
              </p>
            </div>
          </div>
          <p className="text-text-sub-light dark:text-text-sub-dark text-sm font-medium mt-1">
            {rows.length} data points
          </p>
        </div>

        {/* Chart Canvas */}
        <div className="relative w-full aspect-[4/3] bg-white dark:bg-[#1a2c28] rounded-2xl p-4 shadow-sm border border-border-light dark:border-border-dark">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Configuration Section */}
      <div className="flex flex-col px-4 pt-2">
        <h3 className="text-text-main-light dark:text-text-main-dark text-xl font-bold leading-tight pb-4">Configuration</h3>
        <div className="flex flex-col gap-4">
          {/* X-Axis Selector */}
          <div className="flex flex-col gap-2 relative">
            <label className="text-text-main-light dark:text-text-main-dark text-sm font-medium">X-Axis Source</label>
            <div className="relative">
              <button
                onClick={() => { setShowXAxisDropdown(!showXAxisDropdown); setShowYAxisDropdown(false); }}
                className="w-full rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-[#1a2c28] py-3.5 pl-4 pr-10 text-base text-text-main-light dark:text-text-main-dark focus:border-primary-chart focus:outline-none focus:ring-1 focus:ring-primary-chart text-left transition-colors"
              >
                {getColumnLabel(xAxisColumn)}
              </button>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-text-sub-light pointer-events-none">expand_more</span>

              {showXAxisDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#1a2c28] border border-border-light dark:border-border-dark rounded-xl shadow-lg z-30 max-h-48 overflow-y-auto">
                  {columns.map(col => (
                    <button
                      key={col.id}
                      onClick={() => { setXAxisColumn(col.id); setShowXAxisDropdown(false); }}
                      className={`w-full px-4 py-3 text-left text-sm hover:bg-primary-chart/10 transition-colors ${xAxisColumn === col.id ? 'bg-primary-chart/20 text-primary-chart font-medium' : 'text-text-main-light dark:text-text-main-dark'}`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Y-Axis Selector */}
          <div className="flex flex-col gap-2 relative">
            <label className="text-text-main-light dark:text-text-main-dark text-sm font-medium">Y-Axis Source (Numeric)</label>
            <div className="relative">
              <button
                onClick={() => { setShowYAxisDropdown(!showYAxisDropdown); setShowXAxisDropdown(false); }}
                className="w-full rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-[#1a2c28] py-3.5 pl-4 pr-10 text-base text-text-main-light dark:text-text-main-dark focus:border-primary-chart focus:outline-none focus:ring-1 focus:ring-primary-chart text-left transition-colors"
              >
                {getColumnLabel(yAxisColumn)}
              </button>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-text-sub-light pointer-events-none">expand_more</span>

              {showYAxisDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#1a2c28] border border-border-light dark:border-border-dark rounded-xl shadow-lg z-30 max-h-48 overflow-y-auto">
                  {numericColumns.map(col => (
                    <button
                      key={col.id}
                      onClick={() => { setYAxisColumn(col.id); setShowYAxisDropdown(false); }}
                      className={`w-full px-4 py-3 text-left text-sm hover:bg-primary-chart/10 transition-colors ${yAxisColumn === col.id ? 'bg-primary-chart/20 text-primary-chart font-medium' : 'text-text-main-light dark:text-text-main-dark'}`}
                    >
                      {col.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 mt-auto">
        <AIBar variant="chart" />
        <p className="text-center text-xs text-text-sub-light dark:text-text-sub-dark mt-3">Try asking: "Show Revenue trend"</p>
      </div>
    </div>
  );
};

export default ChartView;
