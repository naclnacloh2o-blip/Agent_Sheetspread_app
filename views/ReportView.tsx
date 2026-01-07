import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/apiService';
import { ColumnDef, RowData, Report, ReportSection } from '../services/apiService';

interface ReportViewProps {
  columns?: ColumnDef[];
  rows?: RowData[];
}

const ReportView: React.FC<ReportViewProps> = ({ columns = [], rows = [] }) => {
  const navigate = useNavigate();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Generate report from prompt
  const handleGenerateReport = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const spreadsheetData = {
        _id: 'current',
        name: 'Current Spreadsheet',
        columns,
        rows
      };

      const generatedReport = await api.generateReport(spreadsheetData, prompt);
      setReport(generatedReport);
      setPrompt('');
    } catch (err) {
      console.error('Failed to generate report:', err);
      setError('Không thể sinh báo cáo. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  // Update section content
  const handleUpdateSection = async (sectionId: string, newContent: any) => {
    if (!report) return;

    // Optimistic update
    setReport(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map(s =>
          s.id === sectionId ? { ...s, content: { ...s.content, ...newContent } } : s
        )
      };
    });

    // Sync to backend
    try {
      await api.updateReportSection(report._id, sectionId, newContent);
    } catch (err) {
      console.error('Failed to update section:', err);
    }
  };

  // Render section based on type
  const renderSection = (section: ReportSection) => {
    const { id, type, content } = section;

    switch (type) {
      case 'heading':
        const HeadingTag = `h${content.level || 1}` as keyof JSX.IntrinsicElements;
        const headingClasses = {
          1: 'text-3xl font-serif font-bold',
          2: 'text-xl font-serif font-bold',
          3: 'text-lg font-serif font-semibold'
        };
        return (
          <div key={id} className="group/section relative border-b border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-colors">
            <DragHandle />
            <div className="px-10 py-8">
              <input
                className={`w-full bg-transparent border-none p-0 ${headingClasses[content.level as 1 | 2 | 3] || headingClasses[1]} text-slate-900 dark:text-white focus:ring-0 placeholder-slate-300`}
                defaultValue={content.text}
                onBlur={(e) => handleUpdateSection(id, { text: e.target.value })}
              />
            </div>
          </div>
        );

      case 'paragraph':
        return (
          <div key={id} className="group/section relative border-b border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-colors hover:bg-slate-50/30 dark:hover:bg-white/[0.02]">
            <DragHandle />
            <div className="px-10 py-4">
              <textarea
                className="w-full text-slate-700 dark:text-slate-300 text-base leading-7 font-body bg-transparent border-none p-0 focus:ring-0 resize-none overflow-hidden"
                rows={4}
                defaultValue={content.text}
                onBlur={(e) => handleUpdateSection(id, { text: e.target.value })}
              />
              {content.aiGenerated && (
                <div className="flex justify-end mt-2 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button className="flex items-center gap-1.5 bg-report-blue/10 hover:bg-report-blue/20 text-report-blue px-3 py-1 rounded-full transition-colors text-xs font-bold">
                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                    Rewrite
                  </button>
                </div>
              )}
            </div>
          </div>
        );

      case 'insight':
        return (
          <div key={id} className="group/section relative border-y border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-black/20 my-2">
            <DragHandle />
            <div className="px-10 py-8 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">{content.title}</span>
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-serif font-bold text-slate-900 dark:text-white">{content.metric}</span>
                  {content.change !== undefined && (
                    <span className={`px-2 py-1 rounded ${content.changeType === 'positive' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : content.changeType === 'negative' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'} text-xs font-bold flex items-center gap-1`}>
                      <span className="material-symbols-outlined text-[14px]">
                        {content.changeType === 'positive' ? 'trending_up' : content.changeType === 'negative' ? 'trending_down' : 'trending_flat'}
                      </span>
                      {content.change > 0 ? '+' : ''}{content.change}%
                    </span>
                  )}
                </div>
              </div>
              <button className="size-10 rounded-full bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-400 hover:text-report-blue transition-colors">
                <span className="material-symbols-outlined text-[20px]">edit</span>
              </button>
            </div>
          </div>
        );

      case 'chart':
        return (
          <div key={id} className="group/section relative border-b border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-colors">
            <DragHandle />
            <div className="px-10 py-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">{content.title}</h3>
                <div className="flex items-center gap-2">
                  <button className={`text-xs font-bold px-2 py-1 rounded transition ${content.chartType === 'area' ? 'text-report-blue bg-report-blue/10' : 'text-slate-500 hover:bg-slate-100'}`}>Area</button>
                  <button className={`text-xs font-bold px-2 py-1 rounded transition ${content.chartType === 'bar' ? 'text-report-blue bg-report-blue/10' : 'text-slate-500 hover:bg-slate-100'}`}>Bar</button>
                </div>
              </div>
              <div className="w-full h-[200px] bg-slate-50 dark:bg-slate-800/20 rounded-lg p-4 border border-slate-100 dark:border-slate-800/50">
                <svg className="overflow-visible" fill="none" height="100%" preserveAspectRatio="none" viewBox="0 0 478 150" width="100%" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient gradientUnits="userSpaceOnUse" id={`chartGradient-${id}`} x1="236" x2="236" y1="21" y2="150">
                      <stop stopColor="#197fe6" stopOpacity="0.1"></stop>
                      <stop offset="1" stopColor="#197fe6" stopOpacity="0"></stop>
                    </linearGradient>
                  </defs>
                  <path d="M0 120 C40 120, 60 80, 100 80 S 160 40, 220 50 S 320 100, 380 60 S 440 20, 478 30 V 150 H 0 V 120 Z" fill={`url(#chartGradient-${id})`}></path>
                  <path d="M0 120 C40 120, 60 80, 100 80 S 160 40, 220 50 S 320 100, 380 60 S 440 20, 478 30" stroke="#197fe6" strokeLinecap="round" strokeWidth="2"></path>
                </svg>
              </div>
              <p className="text-center text-xs text-slate-400 mt-2 italic">
                {content.xAxisColumn} vs {content.yAxisColumn}
              </p>
            </div>
          </div>
        );

      case 'table':
        return (
          <div key={id} className="group/section relative">
            <DragHandle />
            <div className="px-10 py-8">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="text-[11px] uppercase tracking-wide text-slate-500 border-b-2 border-slate-100 dark:border-slate-800 font-bold">
                  <tr>
                    {content.columns?.map((col: string, idx: number) => (
                      <th key={idx} className={`py-2 ${idx === 0 ? 'pr-4' : idx === content.columns.length - 1 ? 'pl-4 text-right' : 'px-4 text-right'} whitespace-nowrap`}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {content.rows?.map((row: any[], rowIdx: number) => (
                    <tr key={rowIdx}>
                      {row.map((cell, cellIdx) => (
                        <td key={cellIdx} className={`py-3 ${cellIdx === 0 ? 'pr-4 font-medium text-slate-700 dark:text-slate-200' : cellIdx === row.length - 1 ? 'pl-4 text-right font-bold text-emerald-600' : 'px-4 text-right text-slate-500 font-mono'}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'summary':
        return (
          <div key={id} className="group/section relative border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-black/10">
            <DragHandle />
            <div className="px-10 py-8">
              <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-4">Key Takeaways</h3>
              <ul className="space-y-2 mb-4">
                {content.keyPoints?.map((point: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-report-blue text-[16px] mt-0.5">check_circle</span>
                    {point}
                  </li>
                ))}
              </ul>
              {content.conclusion && (
                <p className="text-slate-700 dark:text-slate-300 italic border-l-4 border-report-blue pl-4">
                  {content.conclusion}
                </p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Drag handle component
  const DragHandle = () => (
    <div className="absolute left-2 top-6 opacity-0 group-hover/section:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
      <span className="material-symbols-outlined text-slate-300 text-[18px]">drag_indicator</span>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-[#f0f2f5] dark:bg-[#0b111a] overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-blue-50 to-transparent dark:from-blue-900/10 dark:to-transparent pointer-events-none z-0"></div>

      {/* Header */}
      <header className="flex items-center px-4 py-3 justify-between bg-white/90 dark:bg-surface-dark/90 z-30 sticky top-0 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 flex-1">
          <button
            onClick={() => navigate(-1)}
            className="text-slate-600 dark:text-slate-300 flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex flex-col">
            <input
              className="text-slate-900 dark:text-white text-base font-serif font-bold tracking-tight bg-transparent border-none p-0 focus:ring-0 w-48 truncate hover:underline decoration-slate-300 decoration-dashed underline-offset-4"
              value={report?.title || 'New Report'}
              onChange={(e) => setReport(prev => prev ? { ...prev, title: e.target.value } : prev)}
            />
            <div className="flex items-center gap-1.5">
              <span className={`size-1.5 rounded-full ${report ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                {report ? 'Generated' : 'Ready'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-1">
          <button className="flex items-center justify-center size-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400">
            <span className="material-symbols-outlined text-[20px]">more_horiz</span>
          </button>
          <button className="flex items-center justify-center px-4 h-9 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity shadow-lg gap-2">
            <span className="text-xs font-bold">Share</span>
            <span className="material-symbols-outlined text-[16px]">ios_share</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-32 pt-6 no-scrollbar z-10 flex flex-col items-center">

        {/* Floating Toolbar */}
        <div className="sticky top-0 z-20 mb-6 bg-white/50 dark:bg-surface-dark/50 backdrop-blur-md p-1.5 rounded-full border border-slate-200/50 dark:border-slate-700/50 shadow-sm flex gap-1">
          {[
            { icon: 'title', tooltip: 'Heading' },
            { icon: 'format_bold', tooltip: 'Bold' },
            { icon: 'format_italic', tooltip: 'Italic' },
            { icon: 'link', tooltip: 'Link' },
            { type: 'separator' },
            { icon: 'add_chart', tooltip: 'Chart', active: true },
            { icon: 'table_chart', tooltip: 'Table' },
            { icon: 'image', tooltip: 'Image' },
          ].map((item, index) => (
            item.type === 'separator' ? (
              <div key={index} className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1 self-center"></div>
            ) : (
              <button key={index} className={`size-8 rounded-full flex items-center justify-center transition-all ${item.active ? 'bg-report-blue text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'}`}>
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              </button>
            )
          ))}
        </div>

        {/* The "Paper" Document */}
        <div className="w-full max-w-2xl bg-white dark:bg-surface-dark shadow-xl shadow-slate-200/50 dark:shadow-none min-h-[800px] flex flex-col sm:rounded-none md:rounded-xl overflow-hidden ring-1 ring-slate-900/5 dark:ring-white/5">

          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <span className="material-symbols-outlined text-6xl text-report-blue animate-pulse">auto_awesome</span>
                <p className="text-slate-500 mt-4 font-medium">Đang sinh báo cáo...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-red-500">
                <span className="material-symbols-outlined text-4xl">error</span>
                <p className="mt-2">{error}</p>
              </div>
            </div>
          ) : report ? (
            // Render report sections
            <>
              {report.sections
                .sort((a, b) => a.order - b.order)
                .map(section => renderSection(section))}
            </>
          ) : (
            // Empty state - show prompt to generate
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <span className="material-symbols-outlined text-8xl text-slate-200 dark:text-slate-700 mb-6">description</span>
              <h3 className="text-xl font-serif font-bold text-slate-900 dark:text-white mb-2">
                Tạo báo cáo mới
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">
                Nhập prompt bên dưới để AI tự động sinh báo cáo từ dữ liệu spreadsheet của bạn.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['Tạo báo cáo doanh thu', 'Phân tích xu hướng', 'Tổng hợp dữ liệu'].map(suggestion => (
                  <button
                    key={suggestion}
                    onClick={() => setPrompt(suggestion)}
                    className="px-3 py-1.5 rounded-full bg-report-blue/10 text-report-blue text-sm font-medium hover:bg-report-blue/20 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trailing Space for typing */}
          {report && (
            <div className="flex-1 min-h-[100px] px-10 py-4 cursor-text hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors relative group">
              <span className="text-slate-300 dark:text-slate-700 group-hover:block hidden">Type '/' to insert...</span>
            </div>
          )}
        </div>

        <div className="h-10"></div>
      </main>

      {/* Floating AI Input */}
      <div className="absolute bottom-[20px] left-0 w-full px-5 z-30 pointer-events-none flex justify-center">
        <form
          onSubmit={(e) => { e.preventDefault(); handleGenerateReport(); }}
          className="pointer-events-auto group relative flex items-center gap-3 p-1.5 bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 shadow-2xl shadow-report-blue/10 rounded-full transition-all focus-within:ring-2 focus-within:ring-report-blue/50 focus-within:border-report-blue backdrop-blur-md bg-opacity-90 dark:bg-opacity-90 w-full max-w-md"
        >
          <div className="flex items-center justify-center size-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md shrink-0">
            <span className={`material-symbols-outlined text-[18px] ${loading ? 'animate-spin' : ''}`}>
              {loading ? 'progress_activity' : 'auto_awesome'}
            </span>
          </div>
          <input
            className="flex-1 bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-0 focus:outline-none text-sm font-medium h-10 px-0"
            placeholder={report ? "Thêm nội dung hoặc chỉnh sửa..." : "Nhập prompt để sinh báo cáo..."}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
          />
          <div className="flex items-center gap-1 pr-1">
            <button
              type="button"
              className="flex items-center justify-center size-8 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">mic</span>
            </button>
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="flex items-center justify-center size-8 rounded-full bg-report-blue text-white shadow-md shrink-0 active:scale-95 transition-transform hover:opacity-90 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportView;
