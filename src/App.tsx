import React, { useState } from 'react';
import { VideoInfo, VideoFormat, DownloadHistoryItem } from './types';
import { Navbar } from './components/Navbar';
import { SearchBox } from './components/SearchBox';
import { VideoDetailCard } from './components/VideoDetailCard';
import { DownloadModal } from './components/DownloadModal';
import { MediaPlayerModal } from './components/MediaPlayerModal';
import { TrendingGrid } from './components/TrendingGrid';
import { HistoryList } from './components/HistoryList';
import { GasCodeViewer } from './components/GasCodeViewer';
import { InfoFooter } from './components/InfoFooter';
import { Sparkles, CheckCircle, Flame, Youtube, Code2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'downloader' | 'search' | 'trending' | 'history' | 'info' | 'gas'>('downloader');
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Theme state: dark / pitch black theme
  const [isDark, setIsDark] = useState<boolean>(true);

  // Modal states
  const [selectedFormatForModal, setSelectedFormatForModal] = useState<VideoFormat | null>(null);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState<boolean>(false);

  const [selectedFormatForPlayer, setSelectedFormatForPlayer] = useState<VideoFormat | null>(null);
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState<boolean>(false);

  // History state
  const [history, setHistory] = useState<DownloadHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('kaito_downloader_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch video information from backend Invidious API
  const handleSearchVideo = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setVideoInfo(null);
    setActiveTab('downloader');

    try {
      const response = await fetch(`/api/video-info?url=${encodeURIComponent(query)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '動画情報の取得に失敗しました。');
      }

      setVideoInfo(data);
    } catch (err: any) {
      console.error("Search error:", err);
      const rawMsg = err?.message || '';
      const userFriendlyMsg = (rawMsg && !rawMsg.includes('pattern') && !rawMsg.includes('fetch') && !rawMsg.includes('aborted') && !rawMsg.includes('SyntaxError'))
        ? rawMsg
        : '動画情報の取得に失敗しました。URLまたは動画ID（例: hN5MBlGv2Ac）をご確認ください。';
      setError(userFriendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Open the mandatory "ダウンロードしますか？表示しますか？" popup
  const handleSelectFormat = (format: VideoFormat) => {
    setSelectedFormatForModal(format);
    setIsDownloadModalOpen(true);
  };

  // Play video directly without modal prompt if needed
  const handlePlayDirect = (format: VideoFormat) => {
    if (!videoInfo) return;
    setSelectedFormatForPlayer(format);
    setIsPlayerModalOpen(true);
    saveHistory(videoInfo, format, 'play');
  };

  // User confirmed "ダウンロード" in modal
  const handleConfirmDownload = (video: VideoInfo, format: VideoFormat) => {
    const isAudio = !format.hasVideo && format.hasAudio;
    const ext = isAudio ? 'mp3' : (format.container || 'mp4');
    const safeTitle = video.title.replace(/[\\/:*?"<>|]/g, '_');
    const filename = `[海斗ダウンローダー] ${safeTitle}_${format.qualityLabel}.${ext}`;

    const proxyUrl = `/api/download-proxy?url=${encodeURIComponent(format.url)}&filename=${encodeURIComponent(filename)}`;
    
    const a = document.createElement('a');
    a.href = proxyUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    saveHistory(video, format, 'download');
    showToast(`「${filename}」のダウンロードを開始しました！`);
  };

  // User confirmed "表示（再生）" in modal
  const handleConfirmPlay = (video: VideoInfo, format: VideoFormat) => {
    setSelectedFormatForPlayer(format);
    setIsPlayerModalOpen(true);
    saveHistory(video, format, 'play');
  };

  // Save item to history
  const saveHistory = (video: VideoInfo, format: VideoFormat, action: 'download' | 'play') => {
    const newItem: DownloadHistoryItem = {
      id: Date.now().toString(),
      videoId: video.videoId,
      title: video.title,
      thumbnailUrl: video.thumbnailUrl,
      quality: format.qualityLabel,
      downloadedAt: new Date().toISOString(),
      action,
      url: format.url
    };

    const updated = [newItem, ...history.filter(h => h.videoId !== video.videoId || h.quality !== format.qualityLabel)].slice(0, 30);
    setHistory(updated);
    try {
      localStorage.setItem('kaito_downloader_history', JSON.stringify(updated));
    } catch {}
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('kaito_downloader_history');
    } catch {}
    showToast('ダウンロード履歴を削除しました');
  };

  return (
    <div className={`min-h-screen ${
      isDark ? 'bg-black text-neutral-100' : 'bg-neutral-950 text-neutral-100'
    } flex flex-col font-sans selection:bg-red-600 selection:text-white transition-colors duration-200`}>
      
      {/* Navigation Header */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        invidiousInstance={videoInfo?.invidiousInstanceUsed || 'yt.omada.cafe'} 
        isDark={isDark}
        setIsDark={setIsDark}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">

        {/* Downloader Main View */}
        {activeTab === 'downloader' && (
          <div>
            {/* Hero Banner (Crimson Red & Pitch Black) */}
            <div className="relative overflow-hidden bg-gradient-to-b from-black via-neutral-950 to-black pt-8 pb-4 border-b border-red-950">
              <div className="max-w-4xl mx-auto px-4 text-center">
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                  <span className="text-red-500">海斗ダウンローダー</span>
                </h2>

                {/* Quick GAS Switch Button */}
                <div className="mt-3 flex items-center justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('gas')}
                    className="px-3.5 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800/80 rounded-xl text-red-300 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    <Code2 className="w-4 h-4 text-red-400" />
                    <span>Google Apps Script (GAS) コードを出力</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Input Search Form */}
            <SearchBox 
              onSearch={handleSearchVideo} 
              isLoading={isLoading} 
              error={error} 
            />

            {/* Video Detail Card */}
            {videoInfo && (
              <VideoDetailCard
                video={videoInfo}
                onSelectFormat={handleSelectFormat}
                onPlayDirect={handlePlayDirect}
              />
            )}

            {/* Default Quick Start / Trending Preview if no video loaded */}
            {!videoInfo && !isLoading && (
              <div className="w-full max-w-4xl mx-auto px-4 my-8">
                <div className="bg-black border border-neutral-800 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-sm font-black text-neutral-300 mb-4 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-red-500" />
                    <span>トレンド動画から選択して解析</span>
                  </h3>
                  <TrendingGrid onSelectVideoId={handleSearchVideo} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Search / Trending Tab */}
        {(activeTab === 'search' || activeTab === 'trending') && (
          <TrendingGrid onSelectVideoId={handleSearchVideo} />
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <HistoryList 
            history={history} 
            onSelectVideoId={handleSearchVideo} 
            onClearHistory={handleClearHistory} 
          />
        )}

        {/* GAS Code Export Tab */}
        {activeTab === 'gas' && (
          <GasCodeViewer />
        )}

        {/* Info & Settings Tab */}
        {activeTab === 'info' && (
          <InfoFooter />
        )}

      </main>

      {/* Mandatory Download or Play Modal Popup */}
      {videoInfo && (
        <DownloadModal
          isOpen={isDownloadModalOpen}
          onClose={() => setIsDownloadModalOpen(false)}
          video={videoInfo}
          format={selectedFormatForModal}
          onConfirmDownload={handleConfirmDownload}
          onConfirmPlay={handleConfirmPlay}
        />
      )}

      {/* In-App Media Player Modal */}
      {videoInfo && (
        <MediaPlayerModal
          isOpen={isPlayerModalOpen}
          onClose={() => setIsPlayerModalOpen(false)}
          video={videoInfo}
          format={selectedFormatForPlayer}
          onDownloadFromPlayer={handleConfirmDownload}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-600 text-white px-4 py-3 rounded-xl shadow-2xl font-black text-xs sm:text-sm flex items-center gap-2 border border-red-400 animate-bounce">
          <CheckCircle className="w-5 h-5 text-white shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
