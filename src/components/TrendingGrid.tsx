import React, { useState, useEffect } from 'react';
import { SearchResult } from '../types';
import { Search, Flame, Eye, Download, AlertCircle } from 'lucide-react';

interface TrendingGridProps {
  onSelectVideoId: (videoId: string) => void;
}

export const TrendingGrid: React.FC<TrendingGridProps> = ({ onSelectVideoId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isTrending, setIsTrending] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = async () => {
    setIsLoading(true);
    setError(null);
    setIsTrending(true);
    try {
      const res = await fetch('/api/trending');
      if (!res.ok) throw new Error('トレンド動画の取得に失敗しました');
      const data = await res.json();
      setResults(data.results || []);
    } catch (err: any) {
      setError(err.message || 'トレンドデータの取得エラー');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);
    setIsTrending(false);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
      if (!res.ok) throw new Error('動画検索に失敗しました');
      const data = await res.json();
      setResults(data.results || []);
    } catch (err: any) {
      setError(err.message || '検索処理でエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrending();
  }, []);

  const formatDuration = (seconds: number) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views: number) => {
    if (!views) return '0';
    if (views >= 10000) return `${(views / 10000).toFixed(1)}万`;
    return views.toLocaleString();
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 my-8">
      
      {/* Search Header */}
      <div className="bg-black border border-red-900/60 rounded-2xl p-6 mb-8 shadow-xl shadow-red-950/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-red-950 border border-red-800 text-red-500">
              {isTrending ? <Flame className="w-5 h-5 text-red-500" /> : <Search className="w-5 h-5 text-red-400" />}
            </div>
            <div>
              <h2 className="text-lg font-black text-white">
                {isTrending ? 'YouTube トレンド動画' : `「${searchQuery}」の検索結果`}
              </h2>
              <p className="text-xs text-neutral-400">
                Invidious API経由で動画を検索・クリックで解析ダウンロード
              </p>
            </div>
          </div>

          {!isTrending && (
            <button
              onClick={fetchTrending}
              className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors self-start md:self-auto border border-neutral-700"
            >
              <Flame className="w-4 h-4 text-red-500" />
              <span>トレンド一覧に戻る</span>
            </button>
          )}
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="キーワードで動画を検索（例: アニメ, 音楽, VTuber）"
            className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-red-600"
          />
          <button
            type="submit"
            disabled={isLoading || !searchQuery.trim()}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-sm rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span>検索</span>
          </button>
        </form>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-red-600/30 border-t-red-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-neutral-300">動画データを取得中...</p>
        </div>
      )}

      {/* Error state */}
      {error && !isLoading && (
        <div className="p-4 bg-red-950/80 border border-red-800 rounded-xl text-red-200 text-sm flex items-center gap-3 my-6">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Grid */}
      {!isLoading && !error && results.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.map((video) => (
            <div
              key={video.videoId}
              onClick={() => onSelectVideoId(video.videoId)}
              className="group bg-black border border-neutral-800 hover:border-red-600/80 rounded-xl overflow-hidden shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between hover:-translate-y-1"
            >
              <div>
                <div className="relative aspect-video bg-neutral-950 overflow-hidden">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
                    }}
                  />
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/90 rounded text-[11px] font-mono text-white font-bold border border-neutral-800">
                    {formatDuration(video.lengthSeconds)}
                  </div>
                  <div className="absolute inset-0 bg-red-600/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="px-3 py-1.5 bg-red-600 text-white font-black text-xs rounded-lg shadow-lg flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" />
                      <span>解析してダウンロード</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-red-400 transition-colors">
                    {video.title}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1.5 truncate">{video.author}</p>
                </div>
              </div>

              <div className="px-3.5 py-2 bg-neutral-950 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-500 font-medium">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" /> {formatViews(video.viewCount)} 回
                </span>
                <span>{video.publishedText}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !error && results.length === 0 && (
        <div className="text-center py-12 bg-black border border-neutral-800 rounded-2xl">
          <p className="text-sm text-neutral-400">該当する動画が見つかりませんでした。</p>
        </div>
      )}

    </div>
  );
};
