import React, { useState } from 'react';
import { Search, Clipboard, X, ArrowRight, Play, AlertCircle, Youtube } from 'lucide-react';

interface SearchBoxProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  error?: string | null;
}

const PRESET_SAMPLES = [
  { label: 'Official髭男dism - Subtitle', query: 'https://www.youtube.com/watch?v=hN5MBlGv2Ac' },
  { label: 'Official髭男dism - Pretender', query: 'https://www.youtube.com/watch?v=TQ8WlA2GXbk' },
  { label: 'Official髭男dism - ミックスナッツ', query: 'https://www.youtube.com/watch?v=cbq4fvP22B0' },
  { label: 'Official髭男dism - 宿命', query: 'https://www.youtube.com/watch?v=-kgOFJG881I' },
  { label: 'Official髭男dism - I LOVE...', query: 'https://www.youtube.com/watch?v=014-jB2d1kE' },
  { label: 'Official髭男dism - Same Blue', query: 'https://www.youtube.com/watch?v=0kPAnGGr-mE' }
];

export const SearchBox: React.FC<SearchBoxProps> = ({ onSearch, isLoading, error }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSearch(inputValue.trim());
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputValue(text);
        onSearch(text);
      }
    } catch {
      // Clipboard permission restriction fallback
    }
  };

  const handleClear = () => {
    setInputValue('');
  };

  const handlePresetClick = (query: string) => {
    setInputValue(query);
    onSearch(query);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4">
      <div className="bg-black/90 border border-red-900/60 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-red-950/30 backdrop-blur-xl">
        <label className="block text-xs sm:text-sm font-bold text-neutral-300 mb-2 flex items-center gap-1.5">
          <Youtube className="w-4 h-4 text-red-500" />
          <span>YouTube URL または 動画IDを入力してください</span>
        </label>
        
        <form onSubmit={handleSubmit} className="relative flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="例: https://www.youtube.com/watch?v=... または 動画ID"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3.5 pr-20 text-white placeholder-neutral-500 focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/30 text-sm sm:text-base transition-all font-sans"
              disabled={isLoading}
            />
            
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {inputValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
                  title="クリア"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handlePaste}
                className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-colors border border-neutral-700"
                title="クリップボードから貼り付け"
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">貼付</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="px-6 py-3.5 bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-sm sm:text-base"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>解析中...</span>
              </>
            ) : (
              <>
                <span>解析して取得</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Error message */}
        {error && (
          <div className="mt-4 p-3.5 bg-red-950/80 border border-red-800 rounded-xl text-red-200 text-xs sm:text-sm flex items-start gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                {error.includes('pattern') || error.includes('fetch') || error.includes('aborted') || error.includes('SyntaxError')
                  ? '動画情報の取得に失敗しました。'
                  : error}
              </p>
              <p className="text-[11px] text-red-300/80 mt-0.5">
                YouTube公式の動画ID（例: <code>ZRtdQ81jPUQ</code>）を直接入力してお試しください。
              </p>
            </div>
          </div>
        )}

        {/* Preset Sample Links */}
        <div className="mt-4 pt-3 border-t border-neutral-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-neutral-400 flex items-center gap-1 font-bold">
            <Play className="w-3 h-3 text-red-500" /> テスト用サンプル動画:
          </span>
          {PRESET_SAMPLES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePresetClick(preset.query)}
              className="px-2.5 py-1 bg-neutral-900 hover:bg-red-950/80 text-neutral-300 hover:text-white hover:border-red-800 rounded-lg transition-colors border border-neutral-800 font-medium"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
