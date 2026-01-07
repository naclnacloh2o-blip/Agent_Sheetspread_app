import React from 'react';
import { useNavigate } from 'react-router-dom';
import AIBar from '../components/AIBar';

interface HomeViewProps {
  onCreateSpreadsheet: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onCreateSpreadsheet }) => {
  const navigate = useNavigate();

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20 overflow-y-auto no-scrollbar relative z-10 bg-background-light dark:bg-background-dark h-full">
      {/* Decorative Image Container */}
      <div className="w-full max-w-[320px] aspect-square mb-8 relative flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/10 rounded-full blur-3xl opacity-60 scale-90"></div>
        <div
          className="relative z-10 w-48 h-48 bg-contain bg-center bg-no-repeat opacity-90 drop-shadow-lg transform hover:scale-105 transition-transform duration-500"
          role="img"
          aria-label="Abstract 3D floating spreadsheet grid illustration"
        >
          {/* Spreadsheet Icon */}
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-9xl text-primary/80 drop-shadow-2xl">table_view</span>
          </div>
        </div>
      </div>

      <div className="text-center max-w-sm mx-auto mb-10 space-y-3">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Your workspace is quiet
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-base leading-relaxed font-medium">
          Import data or start fresh to let the AI weave insights into your numbers.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-[300px]">
        <button
          onClick={onCreateSpreadsheet}
          className="flex items-center justify-center gap-3 h-14 w-full bg-[#64748b] hover:bg-[#475569] text-white text-lg font-bold rounded-2xl shadow-xl shadow-slate-400/20 dark:shadow-slate-900/40 active:scale-95 transition-all ring-1 ring-white/20"
        >
          <span className="material-symbols-outlined text-[24px]">add</span>
          <span>Create New Spreadsheet</span>
        </button>
        <button className="flex items-center justify-center gap-2 h-12 w-full bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold rounded-xl active:scale-95 transition-all border border-slate-200 dark:border-slate-700">
          <span className="material-symbols-outlined text-[20px]">upload_file</span>
          <span>Import from CSV</span>
        </button>
      </div>

      <div className="mt-auto w-full px-4 pb-4">
        <AIBar variant="home" />
      </div>
    </main>
  );
};

export default HomeView;
