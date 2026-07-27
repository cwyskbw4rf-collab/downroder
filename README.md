# デプロイガイド (Deployment Guide) - 海斗ダウンローダー

このアプリケーションを **Render** / **Vercel** / **Google Apps Script (GAS)** にデプロイする手順です。

---

## 1. Render にデプロイする (Render Web Service)

Node.js フルスタックサーバーとして常時起動・運用できます。

1. [Render Dashboard](https://dashboard.render.com) にログインします。
2. **New +** ボタンを押して **Web Service** を選択します。
3. GitHub リポジトリ `kaitodownloader` を選択して連携します。
4. 設定を以下のように指定します：
   - **Name**: `kaitodownloader`
   - **Environment**: `Node`
   - **Build Command**: `yarn install; yarn build`
   - **Start Command**: `yarn start`
   - **Instance Type**: Free
5. **Create Web Service** をクリックすると、自動ビルドが実行され数分でURLが発行されます。

---

## 2. Vercel にデプロイする (Vercel Serverless)

フロントエンドの静的配信と `/api/` Serverless Function が自動構成されます。

1. [Vercel Dashboard](https://vercel.com/dashboard) にログインします。
2. **Add New...** -> **Project** を選択します。
3. GitHub リポジトリ `kaitodownloader` をインポートします。
4. **Framework Preset**: `Vite` が自動選択されます。
5. **Deploy** をクリックします。
   - リポジトリ内の `vercel.json` および `api/index.ts` により、サーバーレス環境で即座に公開されます。

---

## 3. Google Apps Script (GAS) にデプロイする

完全無料で自分専用のダウンロードWebアプリを構築・運用できます。

### 【手順1】GASプロジェクトを作成
1. [Google Apps Script](https://script.google.com/) にアクセスし、**「新しいプロジェクト」**を作成します。
2. プロジェクト名を「`海斗ダウンローダー`」等に設定します。

### 【手順2】コードを貼り付ける

#### 📄 `Code.gs`
GASのエディタ（`Code.gs`）の既存コードをすべて消去し、以下のコードを貼り付けます：

```javascript
/**
 * 海斗ダウンローダー - Google Apps Script (Code.gs)
 * フル機能版: 動画解析 / 検索 / トレンド取得 / 1080p・720p・360p・音声対応
 * サムネイルBase64変換 & 個別リンク発行機能付き
 */

function doGet(e) {
  var template = HtmlService.createTemplateFromFile('Index');
  var query = (e && e.parameter && (e.parameter.v || e.parameter.url || e.parameter.id || e.parameter.q)) || '';
  template.initialQuery = query;
  return template.evaluate()
    .setTitle('海斗ダウンローダー - GAS WebApp')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

var INVIDIOUS_INSTANCES = [
  "https://yt.omada.cafe",
  "https://inv.nadeko.net",
  "https://invidious.privacydev.net",
  "https://invidious.drgns.space"
];

function getBase64Thumbnail(videoId) {
  if (!videoId) return "";
  try {
    var url = "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() === 200) {
      var blob = res.getBlob();
      var contentType = blob.getContentType() || "image/jpeg";
      return "data:" + contentType + ";base64," + Utilities.base64Encode(blob.getBytes());
    }
  } catch(e) {}
  return "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
}

function fetchVideoInfo(query) {
  if (!query) return { error: "URL、動画ID、または検索キーワードを入力してください。" };
  
  var videoId = extractVideoId(query);
  if (!videoId) {
    var searchResults = searchVideos(query);
    if (searchResults && searchResults.length > 0) {
      return { type: "search", query: query, results: searchResults };
    }
    return { error: "「" + query + "」に関する動画が見つかりませんでした。別のキーワードをお試しください。" };
  }

  for (var i = 0; i < INVIDIOUS_INSTANCES.length; i++) {
    try {
      var url = INVIDIOUS_INSTANCES[i] + "/api/v1/videos/" + videoId;
      var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, validateHttpsCertificates: false });
      if (response.getResponseCode() === 200) {
        var data = JSON.parse(response.getContentText());
        return processVideoData(data, videoId, INVIDIOUS_INSTANCES[i]);
      }
    } catch (e) {}
  }

  return generateFallbackVideoData(videoId);
}

function searchVideos(keyword) {
  if (!keyword) return [];
  for (var i = 0; i < INVIDIOUS_INSTANCES.length; i++) {
    try {
      var url = INVIDIOUS_INSTANCES[i] + "/api/v1/search?q=" + encodeURIComponent(keyword) + "&type=video";
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) {
        var list = JSON.parse(res.getContentText());
        return list.slice(0, 12).map(function(item) {
          return {
            videoId: item.videoId,
            title: item.title,
            author: item.author,
            lengthSeconds: item.lengthSeconds || 0,
            thumbnailUrl: getBase64Thumbnail(item.videoId)
          };
        });
      }
    } catch(e) {}
  }
  return [];
}

function getTrendingVideos() {
  for (var i = 0; i < INVIDIOUS_INSTANCES.length; i++) {
    try {
      var url = INVIDIOUS_INSTANCES[i] + "/api/v1/trending?region=JP";
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) {
        var list = JSON.parse(res.getContentText());
        return list.slice(0, 12).map(function(item) {
          return {
            videoId: item.videoId,
            title: item.title,
            author: item.author,
            lengthSeconds: item.lengthSeconds || 0,
            thumbnailUrl: getBase64Thumbnail(item.videoId)
          };
        });
      }
    } catch(e) {}
  }
  return [];
}

function extractVideoId(input) {
  if (!input) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) return input.trim();
  var match = input.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([\w-]{11})/);
  return match ? match[1] : null;
}

function generateFallbackVideoData(videoId) {
  return {
    videoId: videoId,
    title: "YouTube 動画 (" + videoId + ")",
    author: "YouTube クリエイター",
    lengthSeconds: 0,
    thumbnailUrl: getBase64Thumbnail(videoId),
    formats: {
      p1080pVideoOnly: { qualityLabel: "1080p (映像)", container: "mp4", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=137" },
      p720: { qualityLabel: "720p", container: "mp4", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=22" },
      p360: { qualityLabel: "360p", container: "mp4", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=18" },
      audioOnly: [{ qualityLabel: "音声 (m4a)", container: "m4a", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=140" }]
    },
    invidiousInstanceUsed: "Direct Stream Generator"
  };
}

function processVideoData(data, videoId, instance) {
  var p360, p720, p1080p, audioOnly = [];

  if (data.formatStreams) {
    data.formatStreams.forEach(function(fs) {
      var item = { qualityLabel: fs.qualityLabel || fs.resolution || "360p", container: fs.container || "mp4", url: fs.url };
      if (fs.qualityLabel && fs.qualityLabel.indexOf("360p") !== -1 && !p360) p360 = item;
      if (fs.qualityLabel && fs.qualityLabel.indexOf("720p") !== -1 && !p720) p720 = item;
    });
  }

  if (data.adaptiveFormats) {
    data.adaptiveFormats.forEach(function(af) {
      var isAudio = af.type && af.type.indexOf("audio") !== -1;
      if (isAudio) {
        audioOnly.push({ qualityLabel: "音声 (" + (af.container || "m4a") + ")", container: af.container || "m4a", url: af.url });
      }
      if (af.qualityLabel && af.qualityLabel.indexOf("1080p") !== -1 && !p1080p) {
        p1080p = { qualityLabel: "1080p (映像のみ)", container: af.container || "mp4", url: af.url };
      }
    });
  }

  if (!p360) p360 = { qualityLabel: "360p", container: "mp4", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=18" };
  if (!p720) p720 = { qualityLabel: "720p", container: "mp4", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=22" };
  if (!p1080p) p1080p = { qualityLabel: "1080p (映像のみ)", container: "mp4", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=137" };
  if (audioOnly.length === 0) {
    audioOnly.push({ qualityLabel: "音声 (m4a)", container: "m4a", url: "https://yt.omada.cafe/latest_version?id=" + videoId + "&itag=140" });
  }

  return {
    videoId: videoId,
    title: data.title || "Untitled Video",
    author: data.author || "Unknown Channel",
    lengthSeconds: data.lengthSeconds || 0,
    thumbnailUrl: getBase64Thumbnail(videoId),
    formats: { p360: p360, p720: p720, p1080pVideoOnly: p1080p, audioOnly: audioOnly },
    invidiousInstanceUsed: instance
  };
}
```

#### 📄 `Index.html`
GASエディタ左側の「ファイルを追加 (`+`)」から **「HTML」** を選択し、ファイル名を **`Index`** に指定して以下のコードを貼り付けます：

```html
<!DOCTYPE html>
<html>
<head>
  <base target="_top">
  <meta charset="utf-8">
  <title>海斗ダウンローダー - GAS WebApp フル版</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { background-color: #050505; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; }
  </style>
</head>
<body class="bg-black text-white min-h-screen p-3 sm:p-6">
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Header -->
    <header class="flex items-center justify-between p-4 bg-neutral-950 border border-red-950 rounded-2xl shadow-xl">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center font-black text-xl text-white shadow-lg shadow-red-600/50">海</div>
        <div>
          <h1 class="text-lg font-black text-red-500 tracking-wide">海斗ダウンローダー</h1>
          <p class="text-[11px] text-neutral-400">GAS フル機能対応 WebApp (Base64サムネ＆個別リンク発行対応)</p>
        </div>
      </div>
    </header>

    <!-- Search Input -->
    <div class="p-5 bg-neutral-950 border border-red-950/80 rounded-2xl shadow-xl space-y-3">
      <label class="block text-xs font-bold text-neutral-300">YouTube URL / 動画ID / 検索キーワード</label>
      <div class="flex gap-2">
        <input id="queryInput" type="text" placeholder="https://www.youtube.com/watch?v=... または hN5MBlGv2Ac" class="flex-1 bg-black border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:border-red-500 focus:outline-none transition-colors" />
        <button onclick="handleAnalyze()" class="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm rounded-xl transition-all shadow-lg shadow-red-600/30 cursor-pointer shrink-0">
          解析
        </button>
      </div>
      <!-- Sample Quick Links -->
      <div class="flex flex-wrap items-center gap-2 pt-1 text-xs text-neutral-400">
        <span class="text-[11px]">サンプル:</span>
        <button onclick="setQuery('hN5MBlGv2Ac')" class="px-2.5 py-1 bg-neutral-900 border border-neutral-800 hover:border-red-600 rounded-lg text-neutral-300 cursor-pointer">Pretender</button>
        <button onclick="setQuery('ZRtdQ81jPUQ')" class="px-2.5 py-1 bg-neutral-900 border border-neutral-800 hover:border-red-600 rounded-lg text-neutral-300 cursor-pointer">字幕付き動画</button>
      </div>
    </div>

    <!-- Status Loading -->
    <div id="loading" class="hidden p-6 text-center text-sm text-red-400 font-bold animate-pulse bg-neutral-950 border border-neutral-800 rounded-2xl">
      サーバーで動画解析中 (Base64サムネ生成中)...
    </div>

    <!-- Result / Video Detail View -->
    <div id="resultView"></div>

    <!-- Trending Section -->
    <div class="p-5 bg-neutral-950 border border-red-950/50 rounded-2xl shadow-xl space-y-4">
      <div class="flex items-center justify-between pb-2 border-b border-neutral-800">
        <h2 class="text-sm font-bold text-red-400 flex items-center gap-2">🔥 トレンド / 人気動画</h2>
        <button onclick="loadTrending()" class="text-xs text-neutral-400 hover:text-white underline cursor-pointer">更新</button>
      </div>
      <div id="trendingGrid" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        <div class="col-span-full text-center text-xs text-neutral-500 py-4">トレンド動画を読み込み中...</div>
      </div>
    </div>
  </div>

  <!-- Player Modal -->
  <div id="playerModal" class="fixed inset-0 z-50 bg-black/90 backdrop-blur-md hidden flex items-center justify-center p-4">
    <div class="bg-neutral-950 border border-red-900 rounded-2xl max-w-2xl w-full p-4 space-y-3 relative shadow-2xl">
      <button onclick="closePlayerModal()" class="absolute top-3 right-3 p-2 bg-red-600 text-white rounded-full font-bold cursor-pointer">✕</button>
      <h3 id="modalTitle" class="text-sm font-bold text-white pr-8 line-clamp-1"></h3>
      <div id="modalPlayerContent" class="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center"></div>
    </div>
  </div>

  <script>
    var initialQuery = "<?= initialQuery ?>";

    window.onload = function() {
      if (initialQuery) {
        document.getElementById('queryInput').value = initialQuery;
        handleAnalyze();
      }
      loadTrending();
    };

    function setQuery(val) {
      document.getElementById('queryInput').value = val;
      handleAnalyze();
    }

    function handleAnalyze() {
      var q = document.getElementById('queryInput').value.trim();
      if (!q) return alert('URLまたは動画IDを入力してください');
      showLoading(true);

      google.script.run
        .withSuccessHandler(renderVideoResult)
        .withFailureHandler(handleError)
        .fetchVideoInfo(q);
    }

    function generateShareLink(videoId) {
      var baseUrl = window.location.href.split('?')[0].split('#')[0];
      var shareUrl = baseUrl + '?v=' + encodeURIComponent(videoId);
      
      navigator.clipboard.writeText(shareUrl).then(function() {
        alert('🔗 個別配布用リンクをコピーしました！\n\n' + shareUrl + '\n\nこのリンクを誰にでも共有できます。');
      }).catch(function() {
        prompt('このリンクをコピーして共有してください:', shareUrl);
      });
    }

    function renderVideoResult(data) {
      showLoading(false);
      if (!data || data.error) return handleError(data ? data.error : '解析できませんでした');

      if (data.type === 'search' && data.results) {
        var searchHtml = '<div class="p-5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-4 animate-fade-in">' +
          '<h3 class="text-sm font-bold text-red-400">🔍 「' + escapeHtml(data.query) + '」の検索結果 (' + data.results.length + '件)</h3>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">';
        data.results.forEach(function(item) {
          searchHtml += '<div onclick="setQuery(\'' + item.videoId + '\')" class="p-3 bg-black border border-neutral-800 hover:border-red-600 rounded-xl transition-all cursor-pointer group flex flex-col justify-between">' +
            '<div>' +
              '<img src="' + item.thumbnailUrl + '" class="w-full aspect-video object-cover rounded-lg mb-2 bg-neutral-900" />' +
              '<h4 class="text-xs font-bold text-white line-clamp-2 group-hover:text-red-400 mb-1">' + escapeHtml(item.title) + '</h4>' +
              '<p class="text-[10px] text-neutral-400 line-clamp-1">' + escapeHtml(item.author) + '</p>' +
            '</div>' +
            '<button class="mt-2 w-full py-1.5 bg-red-600/20 text-red-400 group-hover:bg-red-600 group-hover:text-white rounded-lg text-[11px] font-bold transition-all">解析してリンク取得</button>' +
          '</div>';
        });
        searchHtml += '</div></div>';
        document.getElementById('resultView').innerHTML = searchHtml;
        return;
      }

      var p1080 = data.formats.p1080pVideoOnly;
      var p720 = data.formats.p720;
      var p360 = data.formats.p360;
      var audio = data.formats.audioOnly && data.formats.audioOnly[0];

      var html = '<div class="p-5 bg-neutral-950 border border-red-900 rounded-2xl shadow-2xl space-y-4 animate-fade-in">' +
        '<div class="flex flex-col sm:flex-row gap-4">' +
          '<img src="' + data.thumbnailUrl + '" class="w-full sm:w-48 aspect-video object-cover rounded-xl border border-neutral-800 shadow-md bg-neutral-900" />' +
          '<div class="flex-1 space-y-2">' +
            '<h2 class="font-black text-white text-base leading-snug">' + escapeHtml(data.title) + '</h2>' +
            '<p class="text-xs text-red-400 font-bold">' + escapeHtml(data.author) + '</p>' +
            '<div class="pt-2 flex flex-wrap gap-2">' +
              (p720 ? '<button onclick="openPlayer(\'' + escapeQuotes(data.title) + '\', \'' + p720.url + '\')" class="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer flex items-center gap-1">▶ インライン再生</button>' : '') +
              '<button onclick="generateShareLink(\'' + data.videoId + '\')" class="px-3.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-red-300 border border-red-800/80 rounded-lg text-xs font-bold shadow-md cursor-pointer flex items-center gap-1">🔗 配布用個別リンクを発行</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pt-2 border-t border-neutral-800">' +
          '<h3 class="text-xs font-bold text-neutral-300 mb-2">ダウンロード & 直リンク</h3>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
            (p1080 ? '<a href="' + p1080.url + '" target="_blank" rel="noopener noreferrer" class="p-2.5 bg-neutral-900 border border-neutral-800 hover:border-red-600 rounded-xl text-xs font-bold text-white flex justify-between items-center"><span>1080p (高画質・映像)</span><span class="text-red-400">DL ↗</span></a>' : '') +
            (p720 ? '<a href="' + p720.url + '" target="_blank" rel="noopener noreferrer" class="p-2.5 bg-neutral-900 border border-neutral-800 hover:border-red-600 rounded-xl text-xs font-bold text-white flex justify-between items-center"><span>720p (標準動画)</span><span class="text-red-400">DL ↗</span></a>' : '') +
            (p360 ? '<a href="' + p360.url + '" target="_blank" rel="noopener noreferrer" class="p-2.5 bg-neutral-900 border border-neutral-800 hover:border-red-600 rounded-xl text-xs font-bold text-white flex justify-between items-center"><span>360p (軽量動画)</span><span class="text-red-400">DL ↗</span></a>' : '') +
            (audio ? '<a href="' + audio.url + '" target="_blank" rel="noopener noreferrer" class="p-2.5 bg-neutral-900 border border-red-900 hover:bg-red-950/40 rounded-xl text-xs font-bold text-red-400 flex justify-between items-center"><span>音声のみ (m4a/MP3)</span><span>DL ↗</span></a>' : '') +
          '</div>' +
        '</div>' +
        '</div>';

      document.getElementById('resultView').innerHTML = html;
    }

    function loadTrending() {
      google.script.run
        .withSuccessHandler(renderTrending)
        .getTrendingVideos();
    }

    function renderTrending(list) {
      if (!list || !list.length) {
        document.getElementById('trendingGrid').innerHTML = '<div class="col-span-full text-center text-xs text-neutral-500 py-4">トレンドの読み込みに失敗しました</div>';
        return;
      }
      var html = '';
      list.forEach(function(item) {
        html += '<div onclick="setQuery(\'' + item.videoId + '\')" class="p-2.5 bg-black border border-neutral-800 hover:border-red-600 rounded-xl transition-all cursor-pointer group">' +
          '<img src="' + item.thumbnailUrl + '" class="w-full aspect-video object-cover rounded-lg mb-2 bg-neutral-900" />' +
          '<h4 class="text-xs font-bold text-white line-clamp-1 group-hover:text-red-400">' + escapeHtml(item.title) + '</h4>' +
          '<p class="text-[10px] text-neutral-400 line-clamp-1">' + escapeHtml(item.author) + '</p>' +
        '</div>';
      });
      document.getElementById('trendingGrid').innerHTML = html;
    }

    function openPlayer(title, url) {
      document.getElementById('modalTitle').innerText = title;
      document.getElementById('modalPlayerContent').innerHTML = '<video controls autoPlay src="' + url + '" class="w-full max-h-[60vh] object-contain rounded-lg"></video>';
      document.getElementById('playerModal').classList.remove('hidden');
    }

    function closePlayerModal() {
      document.getElementById('modalPlayerContent').innerHTML = '';
      document.getElementById('playerModal').classList.add('hidden');
    }

    function showLoading(bool) {
      var el = document.getElementById('loading');
      if (bool) el.classList.remove('hidden'); else el.classList.add('hidden');
    }

    function handleError(err) {
      showLoading(false);
      var msg = typeof err === 'string' ? err : (err && err.message ? err.message : '処理に失敗しました');
      document.getElementById('resultView').innerHTML = '<div class="p-4 bg-red-950 border border-red-800 text-red-200 text-xs font-bold rounded-xl">' + msg + '</div>';
    }

    function escapeHtml(str) {
      return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function escapeQuotes(str) {
      return (str || '').replace(/'/g, "\\'");
    }
  </script>
</body>
</html>
```

### 【手順3】Webアプリとしてデプロイ
1. 右上の **「デプロイ」** -> **「新しいデプロイ」** をクリックします。
2. 歯車アイコンから **「ウェブアプリ」** を選択します。
   - **説明**: `海斗ダウンローダー v1`
   - **次のユーザーとして実行**: `自分`
   - **アクセスできるユーザー**: `全員`
3. **「デプロイ」** をクリックし、アクセス権限を承認します。
4. 発行された **「ウェブアプリのURL」** を取得してアクセスします。
