import React, { useState } from 'react';
import { GAS_CODE_GS, GAS_HTML_CODE } from '../data/gasTemplates';
import { Code2, Copy, Check, Terminal, FileCode, Sparkles, ExternalLink } from 'lucide-react';

export const GasCodeViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'gs' | 'html'>('gs');
  const [copiedGs, setCopiedGs] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const handleCopyGs = () => {
    navigator.clipboard.writeText(GAS_CODE_GS);
    setCopiedGs(true);
    setTimeout(() => setCopiedGs(false), 2000);
  };

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(GAS_HTML_CODE);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto my-8 px-4">
      <div className="bg-black border border-red-900/60 rounded-2xl p-6 shadow-2xl shadow-red-950/40">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 border border-red-800 flex items-center justify-center font-bold">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">Google Apps Script (GAS) 移植テンプレート</h2>
                <span className="px-2 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-800 text-[10px] font-bold">
                  GAS WebApp 完全対応
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Google Apps Script (script.google.com) に貼り付けるだけでウェブアプリ化できます。
              </p>
            </div>
          </div>

          <a
            href="https://script.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-lg shadow-red-600/30 self-start md:self-auto"
          >
            <span>Google Apps Script を開く</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Steps Guide */}
        <div className="my-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">ステップ 1</span>
            Google Apps Scriptで「新規プロジェクト」を作成し、<code>Code.gs</code> に下のコードを貼り付けます。
          </div>
          <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">ステップ 2</span>
            「+」からHTMLファイルを作成し、ファイル名を <code>Index</code> にしてHTMLコードを貼り付けます。
          </div>
          <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl">
            <span className="font-bold text-red-400 block mb-1">ステップ 3</span>
            「デプロイ」&gt;「新しいデプロイ」&gt; 種類「ウェブアプリ」を選択して公開設定（全員アクセス可能）にします。
          </div>
        </div>

        {/* Code Tabs */}
        <div className="flex items-center justify-between mb-3 border-b border-neutral-800 pb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('gs')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                activeTab === 'gs'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Code.gs</span>
            </button>

            <button
              onClick={() => setActiveTab('html')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                activeTab === 'html'
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Index.html</span>
            </button>
          </div>

          {activeTab === 'gs' ? (
            <button
              onClick={handleCopyGs}
              className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-red-400 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
            >
              {copiedGs ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedGs ? 'Code.gs コピー完了！' : 'Code.gs をコピー'}</span>
            </button>
          ) : (
            <button
              onClick={handleCopyHtml}
              className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-red-400 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
            >
              {copiedHtml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedHtml ? 'Index.html コピー完了！' : 'Index.html をコピー'}</span>
            </button>
          )}
        </div>

        {/* Code Display Area */}
        <div className="relative bg-neutral-950 rounded-xl border border-neutral-800 p-4 font-mono text-xs overflow-x-auto max-h-[500px]">
          <pre className="text-neutral-300 leading-relaxed whitespace-pre font-mono">
            {activeTab === 'gs' ? GAS_CODE_GS : GAS_HTML_CODE}
          </pre>
        </div>

      </div>
    </div>
  );
};
