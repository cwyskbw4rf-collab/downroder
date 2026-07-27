import React from 'react';
import { DownloadHistoryItem } from '../types';
import { History, Download, Trash2, ExternalLink } from 'lucide-react';

interface HistoryListProps {
  history: DownloadHistoryItem[];
  onSelectVideoId: (videoId: string) => void;
  onClearHistory: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onSelectVideoId, onClearHistory }) => {
  if (history.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto my-12 px-4 text-center">
        <div className="p-12 bg-black border border-neutral-800 rounded-2xl shadow-xl">
          <History className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-black text-white">ダウンロード・再生履歴はありません</h3>
          <p className="text-xs text-neutral-400 mt-1">
            海斗ダウンローダーで取得・選択した動画の履歴がここに表示されます。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto my-8 px-4">
      <div className="bg-black border border-red-900/60 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-950 border border-red-800 rounded-lg text-red-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white">ダウンロード・再生履歴 ({history.length}件)</h2>
              <p className="text-xs text-neutral-400">ブラウザローカルストレージに保存された履歴</p>
            </div>
          </div>

          <button
            onClick={onClearHistory}
            className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>履歴削除</span>
          </button>
        </div>

        <div className="divide-y divide-neutral-800/80">
          {history.map((item) => (
            <div key={item.id} className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-16 h-11 object-cover rounded-lg border border-neutral-800 shrink-0"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`;
                  }}
                />
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-red-400 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-neutral-400">
                    <span className="px-1.5 py-0.2 bg-neutral-900 rounded text-red-400 font-mono font-bold border border-neutral-800">
                      {item.quality}
                    </span>
                    <span>•</span>
                    <span>{new Date(item.downloadedAt).toLocaleString('ja-JP')}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  onClick={() => onSelectVideoId(item.videoId)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-black flex items-center gap-1 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>再解析</span>
                </button>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-lg transition-colors border border-neutral-800"
                    title="Google Videoリンクを直接開く"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
