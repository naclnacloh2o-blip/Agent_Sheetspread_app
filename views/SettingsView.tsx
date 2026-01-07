import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SettingsView: React.FC = () => {
  const navigate = useNavigate();
  const [smartFormulas, setSmartFormulas] = useState(true);
  const [notifications, setNotifications] = useState(false);
  
  // Assuming the app can support dark mode toggling in the future, 
  // currently the design shows a dark theme preference.
  const [darkMode, setDarkMode] = useState(true); 

  return (
    <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-y-auto no-scrollbar pb-20">
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 flex items-center bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 pb-2 justify-between border-b border-gray-200 dark:border-gray-800">
        <button 
          onClick={() => navigate(-1)}
          className="text-slate-900 dark:text-white flex size-10 shrink-0 items-center justify-center cursor-pointer rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">Settings</h2>
        <div className="size-10 shrink-0"></div> {/* Spacer for balance */}
      </header>

      {/* Content Container */}
      <main className="flex-1 w-full max-w-md mx-auto">
        {/* Profile Header Section */}
        <section className="relative p-6 flex flex-col items-center justify-center overflow-hidden">
          {/* Subtle Poetic Gradient Background */}
          <div className="absolute inset-0 opacity-20 dark:opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary via-purple-500 to-transparent pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-center gap-4 text-center">
            <div className="relative group cursor-pointer">
              <div 
                className="bg-center bg-no-repeat bg-cover rounded-full size-24 border-4 border-surface-light dark:border-surface-dark shadow-xl" 
                style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAZWZGwypjmDDKNQD0tFPkawXLI_Xo9K1caf-EGBPZKsbx8DtjlGCcPXTKaevGyiLiAPRCuFlHOaZV7HA8aKojB8ObUpK_WZMLvlCvcLUY9V9cu8cZ4bFjRGFSn0yrTsqSrLJNl9LwZJM4PEs2RvyViTRpfEeX1uOplj3BEqWHGh10-Ctd25VOm9EI_p_BSPnzsghLpNZCpoR4zOYCPlkN53w_5NaHpBQ-NaCrR11YxKI03-AKcYX2B8oWIG9koM95xyn2Oo1sI7L8K")' }}
              >
              </div>
              <div className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-1.5 shadow-md border-2 border-background-light dark:border-background-dark">
                <span className="material-symbols-outlined text-[16px]">edit</span>
              </div>
            </div>
            <div className="flex flex-col justify-center items-center">
              <h1 className="text-slate-900 dark:text-white text-2xl font-bold leading-tight tracking-tight">Alex Verse</h1>
              <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                <span className="material-symbols-outlined text-primary text-[16px]">verified</span>
                <span className="text-primary text-sm font-semibold">Pro Poet Plan</span>
              </div>
            </div>
          </div>
        </section>

        {/* AI Studio Preferences Group */}
        <section className="mt-2 px-4">
          <h3 className="px-4 pb-2 pt-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">AI Studio</h3>
          <div className="overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark shadow-sm border border-gray-100 dark:border-gray-800">
            {/* Natural Language Mode */}
            <div 
              className="flex items-center gap-4 px-4 py-3.5 justify-between border-b border-gray-100 dark:border-gray-700/50 last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              onClick={() => setSmartFormulas(!smartFormulas)}
            >
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                </div>
                <div className="flex flex-col">
                  <p className="text-slate-900 dark:text-white text-base font-medium leading-normal">Smart Formulas</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-normal">Interpret poetic commands</p>
                </div>
              </div>
              <div className="shrink-0">
                <label className="relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full border-none bg-slate-200 dark:bg-slate-700 p-0.5 has-[:checked]:justify-end has-[:checked]:bg-primary transition-all duration-300 pointer-events-none">
                  <div className="h-[27px] w-[27px] rounded-full bg-white shadow-sm transition-all duration-300"></div>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={smartFormulas} 
                    onChange={() => {}} // handled by parent click
                  />
                </label>
              </div>
            </div>
            {/* Voice Sensitivity */}
            <div className="flex items-center gap-4 px-4 py-3.5 justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">mic</span>
                </div>
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal flex-1">Voice Sensitivity</p>
              </div>
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span className="text-sm">High</span>
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </div>
            </div>
          </div>
        </section>

        {/* General Settings Group */}
        <section className="mt-4 px-4">
          <h3 className="px-4 pb-2 pt-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">General</h3>
          <div className="overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark shadow-sm border border-gray-100 dark:border-gray-800">
            {/* Notifications */}
            <div 
              className="flex items-center gap-4 px-4 py-3.5 justify-between border-b border-gray-100 dark:border-gray-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              onClick={() => setNotifications(!notifications)}
            >
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-[#243647] shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">notifications</span>
                </div>
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal flex-1">Notifications</p>
              </div>
              <div className="shrink-0">
                <label className="relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full border-none bg-slate-200 dark:bg-slate-700 p-0.5 has-[:checked]:justify-end has-[:checked]:bg-primary transition-all duration-300 pointer-events-none">
                  <div className="h-[27px] w-[27px] rounded-full bg-white shadow-sm transition-all duration-300"></div>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={notifications} 
                    onChange={() => {}}
                  />
                </label>
              </div>
            </div>
            {/* Appearance */}
            <div 
              className="flex items-center gap-4 px-4 py-3.5 justify-between border-b border-gray-100 dark:border-gray-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              onClick={() => setDarkMode(!darkMode)}
            >
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-[#243647] shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">dark_mode</span>
                </div>
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal flex-1">Theme</p>
              </div>
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span className="text-sm">{darkMode ? "Dark Mode" : "Light Mode"}</span>
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </div>
            </div>
            {/* Language */}
            <div className="flex items-center gap-4 px-4 py-3.5 justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-[#243647] shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">language</span>
                </div>
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal flex-1">Language</p>
              </div>
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span className="text-sm">English (US)</span>
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </div>
            </div>
          </div>
        </section>

        {/* Support & Legal Group */}
        <section className="mt-4 px-4 mb-8">
          <h3 className="px-4 pb-2 pt-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Support</h3>
          <div className="overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark shadow-sm border border-gray-100 dark:border-gray-800">
            {/* Ask The Muse */}
            <div className="flex items-center gap-4 px-4 py-3.5 justify-between border-b border-gray-100 dark:border-gray-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-[#243647] shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">help_center</span>
                </div>
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal flex-1">Ask the Muse</p>
              </div>
              <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-[20px]">chevron_right</span>
            </div>
            {/* Privacy */}
            <div className="flex items-center gap-4 px-4 py-3.5 justify-between border-b border-gray-100 dark:border-gray-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="text-white flex items-center justify-center rounded-lg bg-[#243647] shrink-0 size-8 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">policy</span>
                </div>
                <p className="text-slate-900 dark:text-white text-base font-medium leading-normal flex-1">Privacy Policy</p>
              </div>
              <span className="material-symbols-outlined text-slate-500 dark:text-slate-400 text-[20px]">launch</span>
            </div>
            {/* Sign Out */}
            <div className="flex items-center gap-4 px-4 py-3.5 justify-between hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="text-red-500 flex items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/20 shrink-0 size-8 shadow-sm group-hover:bg-red-200 dark:group-hover:bg-red-900/30 transition-colors">
                  <span className="material-symbols-outlined text-[20px]">logout</span>
                </div>
                <p className="text-red-500 dark:text-red-400 text-base font-medium leading-normal flex-1">Sign Out</p>
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 dark:text-slate-600 mt-6 font-medium">
             AI Spreadsheet Studio v2.4.0 (Build 492)
          </p>
        </section>
      </main>
    </div>
  );
};

export default SettingsView;
