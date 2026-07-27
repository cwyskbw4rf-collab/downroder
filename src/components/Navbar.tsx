import React from 'react';
import { Download, Youtube, Sparkles, History, Search, Info, Code2, Moon, Sun } from 'lucide-react';

interface NavbarProps {
  activeTab: 'downloader' | 'search' | 'trending' | 'history' | 'info' | 'gas';
  setActiveTab: (tab: 'downloader' | 'search' | 'trending' | 'history' | 'info' | 'gas') => void;
  invidiousInstance: string;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isDark,
  setIsDark 
}) => {
  return (
    <header className={`sticky top-0 z-30 transition-colors duration-200 border-b ${
      isDark 
        ? 'bg-black/95 border-red-900/60 text-white' 
        : 'bg-neutral-900 border-neutral-800 text-white'
    } backdrop-blur-md shadow-xl shadow-red-950/20`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name (Red & Black High Impact) */}
          <div 
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink-0"
            onClick={() => setActiveTab('downloader')}
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-red-700 via-red-600 to-rose-600 flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform duration-200 shrink-0">
              <Download className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="shrink-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-sm sm:text-lg md:text-xl font-black tracking-tight bg-gradient-to-r from-white via-red-100 to-red-400 bg-clip-text text-transparent whitespace-nowrap">
                  海斗ダウンローダー
                </h1>
                <span className="hidden md:inline-flex text-[10px] font-black px-2 py-0.5 rounded-full bg-red-950/90 text-red-400 border border-red-700/80 items-center gap-1 shadow-sm shrink-0 whitespace-nowrap">
                  <Sparkles className="w-2.5 h-2.5" /> GAS
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 hidden lg:block whitespace-nowrap">YouTube 赤黒ダウンローダー (360p/720p/1080p/音声)</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('downloader')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === 'downloader'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Youtube className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400 shrink-0" />
              <span className="whitespace-nowrap hidden sm:inline">ダウンロード</span>
              <span className="whitespace-nowrap sm:hidden">DL</span>
            </button>

            <button
              onClick={() => setActiveTab('search')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === 'search' || activeTab === 'trending'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="whitespace-nowrap">検索</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === 'history'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <History className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="whitespace-nowrap">履歴</span>
            </button>

            <button
              onClick={() => setActiveTab('gas')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === 'gas'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-red-400 bg-red-950/40 border border-red-900/60 hover:bg-red-900/40'
              }`}
              title="Google Apps Script コード出力"
            >
              <Code2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400 shrink-0" />
              <span className="whitespace-nowrap">GAS</span>
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors ml-1 border border-neutral-800"
              title={isDark ? "ダークレッドモード (漆黒)" : "標準ダークモード"}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-red-400" />}
            </button>

            <button
              onClick={() => setActiveTab('info')}
              className={`p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors ${
                activeTab === 'info' ? 'text-red-400 bg-neutral-800' : ''
              }`}
              title="システム情報・設定"
            >
              <Info className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
