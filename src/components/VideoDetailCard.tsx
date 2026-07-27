import React, { useState } from 'react';
import { VideoInfo, VideoFormat } from '../types';
import { Download, Play, Eye, Calendar, Clock, Sparkles, Film, Music, ShieldCheck, ChevronDown, ChevronUp, Link as LinkIcon } from 'lucide-react';

interface VideoDetailCardProps {
  video: VideoInfo;
  onSelectFormat: (format: VideoFormat) => void;
  onPlayDirect: (format: VideoFormat) => void;
}

export const VideoDetailCard: React.FC<VideoDetailCardProps> = ({ video, onSelectFormat, onPlayDirect }) => {
  const [showAllFormats, setShowAllFormats] = useState(false);
  const [showDesc, setShowDesc] = useState(false);

  const formatDuration = (seconds: number) => {
    if (!seconds) return '0:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views: number) => {
    if (!views) return '0 回再生';
    if (views >= 100000000) return `${(views / 100000000).toFixed(1)} 億回再生`;
    if (views >= 10000) return `${(views / 10000).toFixed(1)} 万回再生`;
    return `${views.toLocaleString()} 回再生`;
  };

  const p360 = video.formats.p360 || {
    id: `fb_360p_${video.videoId}`,
    qualityLabel: '360p (MP4)',
    formatType: '360p',
    container: 'mp4',
    mimeType: 'video/mp4',
    hasVideo: true,
    hasAudio: true,
    url: `https://yt.omada.cafe/latest_version?id=${video.videoId}&itag=18`,
    isGoogleVideo: false,
    sizeFormatted: '自動サイズ算定'
  };

  const p720 = video.formats.p720 || {
    id: `fb_720p_${video.videoId}`,
    qualityLabel: '720p (MP4)',
    formatType: '720p',
    container: 'mp4',
    mimeType: 'video/mp4',
    hasVideo: true,
    hasAudio: true,
    url: `https://yt.omada.cafe/latest_version?id=${video.videoId}&itag=22`,
    isGoogleVideo: false,
    sizeFormatted: '自動サイズ算定'
  };

  const audioFormat = video.formats.audioOnly?.[0] || {
    id: `fb_audio_${video.videoId}`,
    qualityLabel: '音声 (M4A)',
    formatType: 'audio',
    container: 'm4a',
    mimeType: 'audio/mp4',
    hasVideo: false,
    hasAudio: true,
    url: `https://yt.omada.cafe/latest_version?id=${video.videoId}&itag=140`,
    isGoogleVideo: false,
    sizeFormatted: '軽量サイズ'
  };

  const p1080p = video.formats.p1080pVideoOnly || {
    id: `fb_1080p_${video.videoId}`,
    qualityLabel: '1080p (FHD映像のみ)',
    formatType: '1080p',
    container: 'mp4',
    mimeType: 'video/mp4',
    hasVideo: true,
    hasAudio: false,
    url: `https://yt.omada.cafe/latest_version?id=${video.videoId}&itag=137`,
    isGoogleVideo: false,
    sizeFormatted: 'FHD映像'
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4">
      <div className="bg-black border border-red-900/60 rounded-2xl overflow-hidden shadow-2xl shadow-red-950/40">
        
        {/* Top Info Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 bg-neutral-950 border-b border-red-950">
          
          {/* Thumbnail */}
          <div className="md:col-span-5 relative group rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-neutral-800 shadow-lg">
            <img 
              src={video.thumbnailUrl} 
              alt={video.title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
              }}
            />
            <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/90 rounded text-xs font-mono font-bold text-white flex items-center gap-1 border border-neutral-800">
              <Clock className="w-3 h-3 text-red-500" />
              {formatDuration(video.lengthSeconds)}
            </div>
            
            {/* Quick Play Button */}
            {p720?.url || p360?.url ? (
              <button
                onClick={() => onPlayDirect(p720 || p360!)}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-semibold"
              >
                <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/40 transform group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 fill-white text-white ml-0.5" />
                </div>
              </button>
            ) : null}
          </div>

          {/* Video Title & Meta */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 bg-red-950/90 text-red-400 border border-red-800/80 rounded-full text-xs font-black flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Invidious API
                </span>
                <span className="text-xs text-neutral-400 font-mono">
                  {video.invidiousInstanceUsed.replace('https://', '')}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-black text-white leading-snug line-clamp-2">
                {video.title}
              </h2>

              <p className="text-sm font-bold text-red-400 mt-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                {video.author}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 mt-3">
                <span className="flex items-center gap-1 font-medium">
                  <Eye className="w-3.5 h-3.5 text-neutral-500" />
                  {formatViews(video.viewCount)}
                </span>
                {video.publishedText && (
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                    {video.publishedText}
                  </span>
                )}
              </div>
            </div>

            {/* Description toggle */}
            {video.description && (
              <div className="mt-4 pt-3 border-t border-neutral-800">
                <button
                  onClick={() => setShowDesc(!showDesc)}
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 font-bold"
                >
                  <span>概要欄を表示</span>
                  {showDesc ? <ChevronUp className="w-3.5 h-3.5 text-red-400" /> : <ChevronDown className="w-3.5 h-3.5 text-red-400" />}
                </button>
                {showDesc && (
                  <p className="text-xs text-neutral-300 mt-2 whitespace-pre-wrap max-h-40 overflow-y-auto bg-neutral-950 p-3 rounded-xl border border-neutral-800 leading-relaxed font-sans">
                    {video.description}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Formats Grid Section */}
        <div className="p-6 bg-black">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-red-500" />
              <span>ダウンロード形式を選択</span>
            </h3>
            <span className="text-xs text-neutral-400">
              ボタン押下で「保存/再生」ポップアップを表示します
            </span>
          </div>

          {/* 4 Main Requested Formats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            
            {/* 360p (映像＋音声) */}
            <div className="bg-neutral-950 border border-neutral-800 hover:border-red-900 rounded-xl p-4 flex flex-col justify-between transition-all group">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-neutral-900 text-neutral-300 border border-neutral-700 rounded text-[11px] font-bold flex items-center gap-1">
                    <Film className="w-3 h-3 text-red-400" /> 360p
                  </span>
                  <span className="text-[11px] text-neutral-400 font-bold">映像＋音声</span>
                </div>
                <h4 className="text-sm font-bold text-white">標準画質 (360p)</h4>
                <p className="text-xs text-neutral-400 mt-1">MP4形式 / 軽量サイズ</p>
                <p className="text-xs font-mono text-red-400 mt-2">{p360?.sizeFormatted || '自動サイズ算定'}</p>
              </div>

              <button
                onClick={() => onSelectFormat(p360)}
                className="mt-4 w-full py-2.5 bg-neutral-900 hover:bg-red-600 text-white text-xs font-black rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>360p 保存/再生</span>
              </button>
            </div>

            {/* 720p (映像＋音声) */}
            <div className="bg-neutral-950 border border-red-800/80 hover:border-red-500 rounded-xl p-4 flex flex-col justify-between transition-all group relative overflow-hidden shadow-lg shadow-red-950/20">
              <div className="absolute top-0 right-0 bg-red-600 text-[10px] font-black text-white px-2 py-0.5 rounded-bl">
                一番人気
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-red-950 text-red-300 border border-red-800 rounded text-[11px] font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> 720p HD
                  </span>
                  <span className="text-[11px] text-red-400 font-bold">映像＋音声</span>
                </div>
                <h4 className="text-sm font-bold text-white">高画質 (720p)</h4>
                <p className="text-xs text-neutral-400 mt-1">MP4形式 / おすすめクオリティ</p>
                <p className="text-xs font-mono text-red-400 mt-2">{p720?.sizeFormatted || '自動サイズ算定'}</p>
              </div>

              <button
                onClick={() => onSelectFormat(p720)}
                className="mt-4 w-full py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md shadow-red-600/30 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>720p 保存/再生</span>
              </button>
            </div>

            {/* 音声のみ (MP3) */}
            <div className="bg-neutral-950 border border-neutral-800 hover:border-red-900 rounded-xl p-4 flex flex-col justify-between transition-all group">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-neutral-900 text-emerald-400 border border-neutral-700 rounded text-[11px] font-bold flex items-center gap-1">
                    <Music className="w-3 h-3" /> MP3 音声
                  </span>
                  <span className="text-[11px] text-emerald-400 font-bold">MP3</span>
                </div>
                <h4 className="text-sm font-bold text-white">音楽・音声抽出 (MP3)</h4>
                <p className="text-xs text-neutral-400 mt-1">MP3 形式 / 高音質抽出</p>
                <p className="text-xs font-mono text-red-400 mt-2">{audioFormat?.sizeFormatted || '軽量 (MP3)'}</p>
              </div>

              <button
                onClick={() => onSelectFormat(audioFormat)}
                className="mt-4 w-full py-2.5 bg-neutral-900 hover:bg-red-600 text-white text-xs font-black rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Music className="w-3.5 h-3.5" />
                <span>MP3 音声 保存/再生</span>
              </button>
            </div>

            {/* 1080p (映像のみ) */}
            <div className="bg-neutral-950 border border-neutral-800 hover:border-red-900 rounded-xl p-4 flex flex-col justify-between transition-all group">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-neutral-900 text-purple-400 border border-neutral-700 rounded text-[11px] font-bold flex items-center gap-1">
                    <Film className="w-3 h-3" /> 1080p
                  </span>
                  <span className="text-[11px] text-purple-300 font-bold">映像のみ</span>
                </div>
                <h4 className="text-sm font-bold text-white">超高画質 (1080p)</h4>
                <p className="text-xs text-neutral-400 mt-1">Full HD Stream (無音)</p>
                <p className="text-xs font-mono text-red-400 mt-2">{p1080p?.sizeFormatted || '大容量'}</p>
              </div>

              <button
                onClick={() => onSelectFormat(p1080p)}
                className="mt-4 w-full py-2.5 bg-neutral-900 hover:bg-red-600 text-white text-xs font-black rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>1080p (映像のみ)</span>
              </button>
            </div>

          </div>

          {/* Toggle All Formats */}
          <div className="pt-2">
            <button
              onClick={() => setShowAllFormats(!showAllFormats)}
              className="w-full py-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <LinkIcon className="w-4 h-4 text-red-500" />
              <span>全フォーマット一覧 (Google VideoストリームURL)</span>
              {showAllFormats ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAllFormats && (
              <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-950 p-2">
                <table className="w-full text-left text-xs text-neutral-300">
                  <thead className="bg-black text-neutral-400 uppercase font-mono text-[11px] border-b border-neutral-800">
                    <tr>
                      <th className="px-3 py-2.5">画質 / タイプ</th>
                      <th className="px-3 py-2.5">形式</th>
                      <th className="px-3 py-2.5">仕様</th>
                      <th className="px-3 py-2.5">サイズ</th>
                      <th className="px-3 py-2.5 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/80 font-sans">
                    {video.formats.allFormats.map((fmt, idx) => (
                      <tr key={idx} className="hover:bg-neutral-900/80 transition-colors">
                        <td className="px-3 py-2 font-bold text-white flex items-center gap-1.5">
                          {fmt.hasVideo ? <Film className="w-3.5 h-3.5 text-red-400" /> : <Music className="w-3.5 h-3.5 text-emerald-400" />}
                          {fmt.qualityLabel}
                        </td>
                        <td className="px-3 py-2 font-mono uppercase text-neutral-400">{fmt.container}</td>
                        <td className="px-3 py-2 text-neutral-400">
                          {fmt.hasVideo && fmt.hasAudio ? '映像＋音声' : fmt.hasVideo ? '映像のみ' : '音声のみ'}
                        </td>
                        <td className="px-3 py-2 font-mono text-neutral-400">{fmt.sizeFormatted}</td>
                        <td className="px-3 py-2 text-right">
                          <button
                            onClick={() => onSelectFormat(fmt)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded font-black text-[11px] transition-colors"
                          >
                            選択
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
