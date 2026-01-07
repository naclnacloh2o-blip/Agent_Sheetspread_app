import React, { useState } from 'react';
import * as api from '../services/apiService';
import { ColumnDef } from '../types';

interface AIBarProps {
  columns?: ColumnDef[];
  onIntent?: (intent: any) => void;
  variant?: 'home' | 'spreadsheet' | 'chart';
}

const AIBar: React.FC<AIBarProps> = ({ columns = [], onIntent, variant = 'home' }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setFeedback(null);

    try {
      // Call backend AI endpoint
      const intent = await api.interpretCommand(input, columns);
      setLoading(false);
      setInput('');

      if (intent) {
        // Show feedback based on action
        const actionMessages: Record<string, string> = {
          'ADD_ROW': '✓ Row added',
          'DELETE_ROW': '✓ Row deleted',
          'CREATE_COLUMN': '✓ Column added',
          'SORT': '✓ Data sorted',
          'UNKNOWN': '? Could not understand command'
        };
        setFeedback(actionMessages[intent.action] || '✓ Done');

        if (onIntent) {
          onIntent(intent);
        }

        // Clear feedback after 2 seconds
        setTimeout(() => setFeedback(null), 2000);
      }
    } catch (error) {
      console.error('AI command failed:', error);
      setLoading(false);
      setFeedback('✗ Failed to process');
      setTimeout(() => setFeedback(null), 2000);
    }
  };

  // Styles based on variant
  const isDark = variant === 'spreadsheet';

  const containerClass = isDark
    ? "bg-[#243b47] border-none"
    : "bg-white dark:bg-[#1a2c28] border border-border-light dark:border-border-dark";

  const textClass = isDark
    ? "text-white placeholder-gray-400"
    : "text-text-main-light dark:text-text-main-dark placeholder:text-text-sub-light";

  const glowClass = isDark
    ? "from-primary to-teal-400 opacity-30 group-hover:opacity-60"
    : "from-primary to-[#4e9785] opacity-20 group-hover:opacity-40";

  const placeholders = {
    home: "Ask AI anything about your data...",
    spreadsheet: "Try: \"Add a row\" or \"Sort by Revenue\"",
    chart: "Try: \"Show Revenue trend\""
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="relative group">
        <div className={`absolute -inset-0.5 bg-gradient-to-r ${glowClass} rounded-full transition duration-500 blur`}></div>
        <form onSubmit={handleSubmit} className={`relative flex items-center ${containerClass} rounded-full px-1.5 py-1.5 shadow-xl`}>
          <div className={`size-9 ${isDark ? 'bg-primary/20' : 'text-primary'} rounded-full flex items-center justify-center shrink-0 ml-1`}>
            <span className={`material-symbols-outlined ${isDark ? 'text-primary' : ''} text-[20px] ${loading ? 'animate-pulse' : ''}`}>
              {loading ? 'hourglass_empty' : 'auto_awesome'}
            </span>
          </div>

          <input
            className={`flex-1 bg-transparent border-none focus:ring-0 focus:outline-none px-3 text-sm py-2 ${textClass}`}
            placeholder={loading ? "Processing..." : placeholders[variant]}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />

          <div className="flex items-center gap-1 pr-1">
            <button type="button" className={`size-8 flex items-center justify-center rounded-full hover:bg-white/5 ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-400 hover:text-gray-600'} transition-colors`}>
              <span className="material-symbols-outlined text-[20px]">mic</span>
            </button>
            <button
              type="submit"
              disabled={loading || !input}
              className={`bg-primary hover:bg-primary/90 text-white rounded-full size-8 flex items-center justify-center shadow-lg transition-transform active:scale-95 disabled:opacity-50`}
            >
              <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
            </button>
          </div>
        </form>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className={`text-center mt-2 py-1 px-3 rounded-full text-xs font-medium ${feedback.startsWith('✓') ? 'bg-green-500/20 text-green-500' : feedback.startsWith('✗') ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
          {feedback}
        </div>
      )}

      {variant === 'home' && !feedback && (
        <div className="text-center mt-2 mb-2">
          <p className="text-xs text-slate-400 dark:text-slate-600 font-medium tracking-wide uppercase">AI Assistant Ready</p>
        </div>
      )}
    </div>
  );
};

export default AIBar;
