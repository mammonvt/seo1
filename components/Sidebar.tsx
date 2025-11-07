import React from 'react';
import { Page } from '../types';
import { NAV_ITEMS, ICONS } from '../constants';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  onSettingsClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, onSettingsClick }) => {
  return (
    <div className="w-64 bg-white flex flex-col shadow-md">
      <div className="flex items-center justify-center h-20 border-b border-slate-200">
        <div className="w-8 h-8 text-primary">{ICONS.sparkles}</div>
        <h1 className="text-xl font-bold ml-2 text-slate-800">Gemini SEO Hub</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.name}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setActivePage(item.name);
            }}
            className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
              activePage === item.name
                ? 'bg-primary-50 text-primary-600'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-6 h-6 mr-3">{item.icon}</span>
            {item.name}
          </a>
        ))}
      </nav>
      <div className="px-4 py-6 border-t border-slate-200">
        <button
          onClick={onSettingsClick}
          className="w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 transition-all mb-4"
        >
          <span className="w-6 h-6 mr-3">{ICONS.settings}</span>
          Cài đặt
        </button>
        <p className="text-xs text-slate-400">© 2024 Gemini SEO Hub</p>
      </div>
    </div>
  );
};

export default Sidebar;
