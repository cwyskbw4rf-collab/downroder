import React, { useState } from 'react';
import { VideoInfo, VideoFormat } from '../types';
import { X, Film, Music, ShieldCheck, ExternalLink, Download, Play, AlertCircle } from 'lucide-react';

interface MediaPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: VideoInfo | null;
  format: VideoFormat | null;
  onDownloadFromPlayer: (video: VideoInfo, format: VideoFormat) => void;
}

export const MediaPlayerModal: React.FC<MediaPlayerModalProps> = ({
  isOpen,
  onClose,
  video,
  format,
  onDownloadFromPlayer
}) => {
  const [playerMode, setPlayerMode] = useState<'embed' | 'stream' | 'invidious'>('embed');
  const [currentSrc, setCurrentSrc] = useState('');

  React.useEffect(() => {
    if (isOpen && format && video) {
      const isAudio = !format.hasVideo && format.hasAudio;
      const proxyUrl = `/api/stream-player?url=${encodeURIComponent(format.url || '')}&videoId=${video.videoId}&formatType=${format.formatType || (isAudio ? 'audio' : '360p')}`;
      setCurrentSrc(proxyUrl);
      // Default to embed for guaranteed smooth playback unless audio-only
      setPlayerMode('embed');
    }
  }, [isOpen, format, video]);

  if (!isOpen || !video || !format) return null;

  const isAudioOnly = !format.hasVideo && format.hasAudio;

  const handleMediaError = () => {
    // Switch immediately to embed on stream failure
    setPlayerMode('embed');
  };

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-2xl animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-3xl bg-black border border-red-900/80 rounded-2xl shadow-2xl shadow-red-950 overflow-hidden flex flex-col my-auto max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Red Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-30 p-2 sm:p-2.5 bg-red-600 hover:bg-red-500 text-white rounded-full shadow-lg shadow-black/80 transition-all cursor-pointer hover:scale-110 active:scale-95 flex items-center justify-center border border-red-400"
          title="閉じる"
          aria-label="閉じる"
        >
          <X className="w-5 h-5 stroke-[3]" />
        </button>

        {/* Header */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 pr-14 bg-neutral-950 border-b border-red-950">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 bg-red-950 text-red-400 border border-red-800 rounded-lg shrink-0">
              {isAudioOnly ? <Music className="w-4 h-4" /> : <Film className="w-4 h-4" />}
            </span>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-base font-black text-white truncate">{video.title}</h3>
              <p className="text-[11px] text-neutral-400 flex items-center gap-2 truncate">
                <span className="truncate">{video.author}</span>
                <span>•</span>
                <span className="text-red-400 font-bold shrink-0">{format.qualityLabel}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Player Mode Switcher Tabs for Video */}
        {!isAudioOnly && (
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 p-2 bg-neutral-950 border-b border-neutral-800 text-xs font-bold overflow-x-auto">
            <button
              onClick={() => setPlayerMode('embed')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                playerMode === 'embed' ? 'bg-red-600 text-white shadow-md shadow-red-600/30 font-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>YouTube 埋め込み (動作確実)</span>
            </button>
            <button
              onClick={() => setPlayerMode('stream')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                playerMode === 'stream' ? 'bg-red-600 text-white shadow-md shadow-red-600/30 font-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>ストリーム直接再生</span>
            </button>
            <button
              onClick={() => setPlayerMode('invidious')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                playerMode === 'invidious' ? 'bg-red-600 text-white shadow-md shadow-red-600/30 font-black' : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Invidious 埋め込み</span>
            </button>
          </div>
        )}

        {/* Media Player Body */}
        <div className="bg-neutral-950/60 flex-1 flex flex-col items-center justify-center p-3 sm:p-6 min-h-[280px] overflow-y-auto">
          {isAudioOnly ? (
            <div className="w-full max-w-md p-5 sm:p-6 bg-black border border-red-900/60 rounded-2xl text-center flex flex-col items-center my-auto shadow-2xl relative">
              
              <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shadow-2xl mb-4 border border-red-900/40 shrink-0">
                <img 
                  src={video.thumbnailUrl} 
                  alt={video.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-center justify-center">
                  <Music className="w-10 h-10 text-red-500 animate-pulse" />
                </div>
              </div>

              <h4 className="text-sm sm:text-base font-bold text-white mb-1 line-clamp-2 leading-snug">{video.title}</h4>
              <p className="text-xs text-red-400 font-semibold mb-5">{video.author}</p>

              <audio
                controls
                autoPlay
                src={currentSrc}
                onError={handleMediaError}
                className="w-full focus:outline-none accent-red-600 rounded-lg"
              />

              <div className="mt-5 w-full flex items-center justify-center gap-2">
                <button
                  onClick={() => onDownloadFromPlayer(video, format)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-md shadow-red-600/30 cursor-pointer active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>この音声をダウンロード</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center bg-black rounded-xl overflow-hidden min-h-[260px]">
              {playerMode === 'embed' && (
                <div className="w-full aspect-video rounded-lg overflow-hidden border border-neutral-800 shadow-2xl">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1`}
                    title={video.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              {playerMode === 'invidious' && (
                <div className="w-full aspect-video rounded-lg overflow-hidden border border-neutral-800 shadow-2xl">
                  <iframe
                    src={`https://yt.omada.cafe/embed/${video.videoId}?autoplay=1`}
                    title={video.title}
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                </div>
              )}

              {playerMode === 'stream' && (
                <video
                  controls
                  autoPlay
                  playsInline
                  src={currentSrc}
                  className="w-full max-h-[60vh] object-contain rounded-lg shadow-2xl"
                  onError={handleMediaError}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer info & close bar */}
        <div className="p-3 px-4 sm:px-6 bg-neutral-950 border-t border-red-950 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-[11px] sm:text-xs">
              {playerMode === 'embed' ? 'YouTube 埋め込みプレイヤーで高画質再生中' : playerMode === 'invidious' ? 'Invidious プレイヤーで再生中' : 'ストリーム直接再生'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onDownloadFromPlayer(video, format)}
              className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>保存する</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              閉じる
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
