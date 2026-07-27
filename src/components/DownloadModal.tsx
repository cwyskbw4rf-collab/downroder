import React, { useState } from 'react';
import { VideoInfo, VideoFormat } from '../types';
import { Download, Play, ExternalLink, Copy, Check, X, ShieldCheck, Film, Music } from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: VideoInfo;
  format: VideoFormat | null;
  onConfirmDownload: (video: VideoInfo, format: VideoFormat) => void;
  onConfirmPlay: (video: VideoInfo, format: VideoFormat) => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  video,
  format,
  onConfirmDownload,
  onConfirmPlay
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !format) return null;

  const handleCopyUrl = () => {
    if (format.url) {
      navigator.clipboard.writeText(format.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isGoogleVideo = format.url?.includes('googlevideo.com') || format.isGoogleVideo;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-black border border-red-800/80 rounded-2xl shadow-2xl shadow-red-950/80 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prominent Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-30 p-2 bg-red-600 hover:bg-red-500 text-white rounded-full shadow-lg transition-all cursor-pointer hover:scale-110 active:scale-95 flex items-center justify-center border border-red-400"
          title="閉じる"
          aria-label="閉じる"
        >
          <X className="w-4 h-4 stroke-[3]" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 pr-12 bg-neutral-950 border-b border-red-950">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600/20 text-red-400 border border-red-800 flex items-center justify-center font-bold">
              海
            </div>
            <div>
              <h3 className="text-base font-black text-white">海斗ダウンローダー</h3>
              <p className="text-[11px] text-neutral-400">ストリーム取得完了</p>
            </div>
          </div>
        </div>

        {/* Video & Format Summary */}
        <div className="p-6 bg-black">
          <div className="flex items-center gap-3 p-3 bg-neutral-950 rounded-xl border border-neutral-800 mb-5">
            <img 
              src={video.thumbnailUrl} 
              alt={video.title} 
              className="w-20 h-14 object-cover rounded-lg border border-neutral-800 shrink-0"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
              }}
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-white truncate">{video.title}</h4>
              <p className="text-[11px] text-red-400 mt-0.5">{video.author}</p>
              
              <div className="mt-1 flex items-center gap-2">
                <span className="px-2 py-0.5 bg-red-950 text-red-300 border border-red-800 rounded text-[10px] font-black flex items-center gap-1">
                  {format.hasVideo ? <Film className="w-2.5 h-2.5" /> : <Music className="w-2.5 h-2.5" />}
                  {format.qualityLabel} ({format.container.toUpperCase()})
                </span>
                {isGoogleVideo && (
                  <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> googlevideo.com
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Main Prompt Question Requested by User */}
          <div className="text-center my-4 p-4 bg-neutral-950 border border-red-900/50 rounded-xl">
            <p className="text-base font-extrabold text-white leading-relaxed">
              ダウンロードしますか？<br />それとも表示（再生）しますか？
            </p>
            <p className="text-xs text-neutral-400 mt-1.5">
              動画URL: <code className="text-red-400 font-mono">googlevideo.com</code>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            
            {/* Download Option */}
            <button
              onClick={() => {
                onConfirmDownload(video, format);
                onClose();
              }}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-all cursor-pointer active:scale-95"
            >
              <Download className="w-5 h-5" />
              <span>ダウンロード</span>
            </button>

            {/* Play Option */}
            <button
              onClick={() => {
                onConfirmPlay(video, format);
                onClose();
              }}
              className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-white font-black rounded-xl border border-neutral-700 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <Play className="w-5 h-5 text-red-500 fill-red-500/20" />
              <span>表示（再生）</span>
            </button>

          </div>

          {/* Google Video Links Footer Actions */}
          <div className="mt-5 pt-4 border-t border-neutral-800/80 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span className="font-bold text-neutral-300">Google Video 直リンク URL</span>
              <button
                onClick={handleCopyUrl}
                className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'コピー完了！' : 'URLをコピー'}</span>
              </button>
            </div>

            <a
              href={format.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-neutral-950 hover:bg-neutral-900 rounded-lg border border-neutral-800 text-[11px] font-mono text-red-400 truncate flex items-center justify-between gap-2 transition-colors"
              title="Google Videoの直リンクを新しいタブで開く"
            >
              <span className="truncate">{format.url}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
            </a>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-neutral-950 border-t border-neutral-800 text-center">
          <button
            onClick={onClose}
            className="text-xs text-neutral-400 hover:text-white font-bold"
          >
            キャンセル
          </button>
        </div>

      </div>
    </div>
  );
};
