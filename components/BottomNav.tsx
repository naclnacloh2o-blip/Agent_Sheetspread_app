import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  // Dark mode styling logic
  // The Spreadsheet view (path /spreadsheet) has a specific dark navbar in the screenshot.
  // The Settings view (path /settings) is also dark.
  // The Chart view (path /chart) has a white navbar.
  const isDarkPage = location.pathname === '/spreadsheet' || location.pathname === '/settings' || location.pathname === '/report';

  const containerClass = isDarkPage
    ? "bg-[#111c21] border-t border-white/5 text-gray-500"
    : "bg-white/90 backdrop-blur-lg border-t border-border-light text-text-sub-light";

  const activeClass = isDarkPage
    ? "text-white"
    : "text-primary";

  const inactiveClass = isDarkPage
    ? "text-gray-500 hover:text-gray-300"
    : "text-text-sub-light hover:text-primary";

  return (
    <nav className={`${containerClass} px-6 pb-safe pt-3 shrink-0 z-50 transition-colors duration-300`}>
      <div className="flex justify-between items-center max-w-sm mx-auto h-full">
        <button
          onClick={() => navigate('/')}
          className={`flex flex-col items-center gap-1 group ${isActive('/') ? activeClass : inactiveClass}`}
        >
          <div className={`p-1.5 rounded-xl transition-colors ${isActive('/') ? '' : 'group-hover:bg-white/5'}`}>
            <span className="material-symbols-outlined text-[26px]">home</span>
          </div>
          <span className="text-[10px] font-medium">Home</span>
        </button>

        <button
          onClick={() => navigate('/spreadsheet')}
          className={`flex flex-col items-center gap-1 group ${isActive('/spreadsheet') ? activeClass : inactiveClass}`}
        >
          <div className={`p-1.5 rounded-xl transition-colors ${isActive('/spreadsheet') ? '' : 'group-hover:bg-white/5'}`}>
            <span className="material-symbols-outlined text-[26px]">table_view</span>
          </div>
          <span className="text-[10px] font-medium">Data</span>
        </button>

        <button
          onClick={() => navigate('/chart')}
          className={`flex flex-col items-center gap-1 group ${isActive('/chart') ? activeClass : inactiveClass}`}
        >
          <div className={`p-1.5 rounded-xl transition-colors ${isActive('/chart') ? '' : 'group-hover:bg-white/5'}`}>
            <span className="material-symbols-outlined text-[26px]">bar_chart</span>
          </div>
          <span className="text-[10px] font-medium">Charts</span>
        </button>

        <button
          onClick={() => navigate('/report')}
          className={`flex flex-col items-center gap-1 group ${isActive('/report') ? activeClass : inactiveClass}`}
        >
          <div className={`p-1.5 rounded-xl transition-colors ${isActive('/report') ? '' : 'group-hover:bg-white/5'}`}>
            <span className="material-symbols-outlined text-[26px]">description</span>
          </div>
          <span className="text-[10px] font-medium">Report</span>
        </button>

        <button
          onClick={() => navigate('/settings')}
          className={`flex flex-col items-center gap-1 group ${isActive('/settings') ? activeClass : inactiveClass}`}
        >
          <div className={`p-1.5 rounded-xl group-hover:bg-white/5 transition-colors ${isActive('/settings') ? '' : 'group-hover:bg-white/5'}`}>
            <span className={`${isActive('/settings') ? 'material-symbols-filled' : 'material-symbols-outlined'} text-[26px]`}>settings</span>
          </div>
          <span className="text-[10px] font-medium">Settings</span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
