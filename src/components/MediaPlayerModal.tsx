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
  const [hasError, setHasError] = useState(false);

  if (!isOpen || !video || !format) return null;

  const isAudioOnly = !format.hasVideo && format.hasAudio;

  const proxyStreamUrl = `/api/stream-player?url=${encodeURIComponent(format.url || '')}&videoId=${video.videoId}&formatType=${format.formatType || '360p'}`;
  const directUrl = format.url || `https://yt.omada.cafe/latest_version?id=${video.videoId}&itag=${isAudioOnly ? '140' : '18'}`;

  const [currentSrc, setCurrentSrc] = useState(proxyStreamUrl);
  const [useEmbed, setUseEmbed] = useState(false);

  React.useEffect(() => {
    if (format && video) {
      const isAudio = !format.hasVideo && format.hasAudio;
      const proxyUrl = `/api/stream-player?url=${encodeURIComponent(format.url || '')}&videoId=${video.videoId}&formatType=${format.formatType || (isAudio ? 'audio' : '360p')}`;
      setCurrentSrc(proxyUrl);
      setHasError(false);
      setUseEmbed(false);
    }
  }, [format, video]);

  const handleMediaError = () => {
    if (currentSrc.includes('/api/stream-player')) {
      // Fallback to direct stream URL
      setCurrentSrc(directUrl);
    } else if (!useEmbed && !isAudioOnly) {
      // Fallback to YouTube embed player
      setUseEmbed(true);
    } else {
      setHasError(true);
    }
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
              {useEmbed ? (
                <div className="w-full aspect-video rounded-lg overflow-hidden border border-neutral-800 shadow-2xl">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1`}
                    title={video.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : hasError ? (
                <div className="p-6 text-center flex flex-col items-center max-w-md my-auto">
                  <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
                  <h4 className="text-white font-bold text-sm mb-1">ストリーム再生に失敗しました</h4>
                  <p className="text-xs text-neutral-400 mb-4">
                    動画サーバーの制限により直接再生できない可能性があります。直接ダウンロードまたは新規タブで開いて保存してください。
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => setUseEmbed(true)}
                      className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-red-500" />
                      <span>YouTube 埋め込みで再生</span>
                    </button>
                    <button
                      onClick={() => onDownloadFromPlayer(video, format)}
                      className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-red-600/30 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>ファイルをダウンロード</span>
                    </button>
                  </div>
                </div>
              ) : (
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
            <span className="text-[11px] sm:text-xs">ストリーム直接再生</span>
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
