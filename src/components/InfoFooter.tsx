import React from 'react';
import { ShieldCheck, Server, Download, Film, Music, CheckCircle2, Code2 } from 'lucide-react';

export const InfoFooter: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto my-8 px-4">
      <div className="bg-black border border-red-900/60 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-red-950/30 text-neutral-300 text-xs sm:text-sm leading-relaxed space-y-6">
        
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-800">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 border border-red-800 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">海斗ダウンローダー 仕様・GAS対応概要</h2>
            <p className="text-xs text-neutral-400">Google Apps Script & Invidious Google Video Integration</p>
          </div>
        </div>

        {/* Formats support */}
        <div>
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5">
            <Download className="w-4 h-4 text-red-500" /> 対応フォーマット仕様
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 font-sans">
            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
              <span className="font-bold text-red-400 flex items-center gap-1">
                <Film className="w-3.5 h-3.5" /> 360p & 720p (映像＋音声)
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                標準・高画質の動画（音声統合済み）。保存・再生ダイアログが起動します。
              </p>
            </div>
            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
              <span className="font-bold text-emerald-400 flex items-center gap-1">
                <Music className="w-3.5 h-3.5" /> 音声のみ (Audio Stream)
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                音楽やポッドキャストの保存に最適。M4A/WebMフォーマットで抽出します。
              </p>
            </div>
            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
              <span className="font-bold text-purple-400 flex items-center gap-1">
                <Film className="w-3.5 h-3.5" /> 1080p (映像のみ)
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                超高画質Full HD映像ストリーム。無音動画のダウンロードに対応。
              </p>
            </div>
            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
              <span className="font-bold text-amber-400 flex items-center gap-1">
                <Server className="w-3.5 h-3.5" /> Google Video 直リンク
              </span>
              <p className="text-xs text-neutral-400 mt-1">
                すべてのストリームURLはYouTube元サーバー (googlevideo.com) です。
              </p>
            </div>
          </div>
        </div>

        {/* GAS Info */}
        <div className="p-4 bg-neutral-950 border border-red-900/60 rounded-xl">
          <h4 className="text-xs font-bold text-red-400 mb-1 flex items-center gap-1">
            <Code2 className="w-4 h-4" /> GAS (Google Apps Script) 移植機能
          </h4>
          <p className="text-xs text-neutral-400 leading-relaxed">
            「GASコード」タブからCode.gsとIndex.htmlをコピーしてGoogle DriveのGoogle Apps Scriptに設置すれば、GAS Webアプリとしても運用可能です。
          </p>
        </div>

        {/* Invidious API Info */}
        <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl">
          <h4 className="text-xs font-bold text-neutral-200 mb-1 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-red-500" /> Invidious API 冗長化
          </h4>
          <p className="text-xs text-neutral-400 leading-relaxed">
            メインインスタンスとして <code>yt.omada.cafe</code> を優先接続し、フォールバックシステムによりスムーズに動画情報を解析します。
          </p>
        </div>

        <div className="pt-4 border-t border-neutral-800 text-center text-xs text-neutral-500 flex flex-col items-center gap-1">
          <p>© 2026 海斗ダウンローダー - Built with React, Express, GAS & Invidious API</p>
          <p className="text-[11px] text-neutral-600">赤と黒のハイコントラスト・ダークモード統合デザイン</p>
        </div>

      </div>
    </div>
  );
};
