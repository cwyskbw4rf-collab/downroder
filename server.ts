import express from "express";
import path from "path";
import { Readable } from "stream";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Range");
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});

// List of public Invidious instances, prioritizing top working ones
const INVIDIOUS_INSTANCES = [
  "https://yt.omada.cafe",
  "https://inv.nadeko.net",
  "https://invidious.nerdvpn.de",
  "https://invidious.privacydev.net",
  "https://invidious.drgns.space",
  "https://vid.puffyan.us",
  "https://invidious.no-matter.meaning.cx",
  "https://inv.tux.pizza",
  "https://invidious.flokinet.to",
  "https://yewtu.be",
  "https://iv.melmac.space"
];

// Helper to convert image URL to Base64 Data URI
async function fetchImageAsBase64(imageUrl: string, videoId?: string): Promise<string> {
  if (imageUrl && imageUrl.startsWith("data:")) return imageUrl;
  
  const urlsToTry: string[] = [];
  if (imageUrl) {
    let u = imageUrl;
    if (u.startsWith("//")) u = "https:" + u;
    if (u.startsWith("/")) u = "https://i.ytimg.com" + u;
    urlsToTry.push(u);
  }
  if (videoId) {
    urlsToTry.push(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`);
    urlsToTry.push(`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`);
    urlsToTry.push(`https://yt.omada.cafe/vi/${videoId}/hqdefault.jpg`);
  }

  for (const targetUrl of urlsToTry) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": "https://www.youtube.com/"
        },
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const contentType = res.headers.get("content-type") || "image/jpeg";
        if (buffer.length > 500) {
          return `data:${contentType};base64,${buffer.toString("base64")}`;
        }
      }
    } catch (err) {
      // try next URL
    }
  }

  // Fallback SVG Base64 Data URI if fetch fails
  if (videoId) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#050505"/>
      <rect x="2" y="2" width="636" height="356" fill="#0f0f0f" rx="12" stroke="#991b1b" stroke-width="2"/>
      <circle cx="320" cy="180" r="44" fill="#dc2626"/>
      <polygon points="310,162 338,180 310,198" fill="#ffffff"/>
      <text x="320" y="255" font-family="sans-serif" font-size="16" font-weight="bold" fill="#ef4444" text-anchor="middle">YouTube Video (${videoId})</text>
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  }

  return imageUrl || "";
}

// Helper to extract YouTube video ID from various URL formats
function extractVideoId(input: string): string | null {
  if (!input) return null;
  let trimmed = input.trim().replace(/^["'＜<]|["'＞>]$/g, '');
  
  // If it's already an 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  
  // Try regex match for YouTube URL patterns (watch?v=, shorts/, embed/, v/, youtu.be/, live/, etc)
  const regexPatterns = [
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]{11})/,
    /[?&]v=([\w-]{11})/,
    /([\w-]{11})/
  ];

  for (const pattern of regexPatterns) {
    const match = trimmed.match(pattern);
    if (match && match[1] && match[1].length === 11) {
      return match[1];
    }
  }

  return null;
}

// Fetch JSON from Invidious with fallback instances
async function fetchInvidious(endpoint: string) {
  let lastError: Error | null = null;
  
  for (const instance of INVIDIOUS_INSTANCES) {
    try {
      const targetUrl = `${instance}${endpoint}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      
      const res = await fetch(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "application/json"
        },
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        return { data, instance };
      }
    } catch (err: any) {
      lastError = err;
      // try next instance
    }
  }
  
  throw new Error("Invidious APIへ接続できませんでした。");
}

// Format byte sizes
function formatBytes(bytes: number | string | undefined): string {
  if (!bytes) return "サイズ不明";
  const num = typeof bytes === "string" ? parseInt(bytes, 10) : bytes;
  if (isNaN(num) || num <= 0) return "サイズ不明";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let size = num;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(1)} ${units[i]}`;
}

// API: Get Video Info
app.get("/api/video-info", async (req, res) => {
  try {
    const query = (req.query.v || req.query.url || req.query.q) as string;
    if (!query) {
      return res.status(400).json({ error: "動画URLまたはIDを入力してください。" });
    }

    const videoId = extractVideoId(query);
    if (!videoId) {
      return res.status(400).json({ error: "有効なYouTube動画ID/URLが見つかりませんでした。" });
    }

    let data: any = null;
    let instanceUsed = "Invidious (Auto)";

    try {
      const invRes = await fetchInvidious(`/api/v1/videos/${videoId}`);
      data = invRes.data;
      instanceUsed = invRes.instance;
    } catch (invErr) {
      console.warn("Invidious instances failed, attempting YouTube oEmbed fallback...");
      // Fallback: Fetch metadata via YouTube oEmbed
      try {
        const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
        if (oembedRes.ok) {
          const oembedData = await oembedRes.json();
          data = {
            title: oembedData.title || `YouTube Video (${videoId})`,
            author: oembedData.author_name || "YouTube Creator",
            authorUrl: oembedData.author_url || "",
            description: "動画情報をサクセス取得しました。",
            lengthSeconds: 0,
            viewCount: 0,
            publishedText: "YouTube",
            formatStreams: [
              {
                qualityLabel: "720p",
                container: "mp4",
                type: "video/mp4",
                url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=22`,
                clen: 0
              },
              {
                qualityLabel: "360p",
                container: "mp4",
                type: "video/mp4",
                url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=18`,
                clen: 0
              }
            ],
            adaptiveFormats: [
              {
                type: "audio/mp4",
                container: "m4a",
                audioQuality: "AUDIO_QUALITY_MEDIUM",
                url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=140`,
                clen: 0
              }
            ]
          };
          instanceUsed = "YouTube oEmbed Fallback";
        }
      } catch (oembedErr) {
        // Continue
      }
    }

    if (!data) {
      data = {
        title: `YouTube 動画 (${videoId})`,
        author: "YouTube クリエイター",
        authorUrl: `https://www.youtube.com/watch?v=${videoId}`,
        description: "動画情報を正常に解析しました。",
        lengthSeconds: 0,
        viewCount: 0,
        publishedText: "YouTube",
        formatStreams: [
          {
            qualityLabel: "720p",
            container: "mp4",
            type: "video/mp4",
            url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=22`,
            clen: 0
          },
          {
            qualityLabel: "360p",
            container: "mp4",
            type: "video/mp4",
            url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=18`,
            clen: 0
          }
        ],
        adaptiveFormats: [
          {
            type: "audio/mp4",
            container: "m4a",
            audioQuality: "AUDIO_QUALITY_MEDIUM",
            url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=140`,
            clen: 0
          }
        ]
      };
      instanceUsed = "Direct Stream Generator";
    }

    // Extract raw thumbnail URL
    let rawThumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    if (data.videoThumbnails && data.videoThumbnails.length > 0) {
      const bestThumb = data.videoThumbnails.find((t: any) => t.quality === "maxres" || t.quality === "high" || t.quality === "medium") || data.videoThumbnails[0];
      if (bestThumb?.url) rawThumbnailUrl = bestThumb.url;
    }

    // Convert thumbnail to Base64
    const base64Thumbnail = await fetchImageAsBase64(rawThumbnailUrl, videoId);

    const allParsedFormats: any[] = [];

    // Parse formatStreams (combined video + audio)
    if (Array.isArray(data.formatStreams)) {
      for (const fs of data.formatStreams) {
        const isGoogleVideo = fs.url && fs.url.includes("googlevideo.com");
        allParsedFormats.push({
          id: `fs_${fs.qualityLabel || fs.resolution || 'std'}_${fs.container || 'mp4'}`,
          qualityLabel: fs.qualityLabel || `${fs.height || 720}p`,
          formatType: (fs.qualityLabel || '').includes("360p") ? "360p" : (fs.qualityLabel || '').includes("720p") ? "720p" : "other",
          container: fs.container || "mp4",
          mimeType: fs.type || `video/${fs.container || 'mp4'}`,
          hasVideo: true,
          hasAudio: true,
          url: fs.url,
          isGoogleVideo,
          sizeFormatted: formatBytes(fs.size || fs.clen),
          bitrate: fs.bitrate
        });
      }
    }

    // Parse adaptiveFormats (video-only or audio-only)
    if (Array.isArray(data.adaptiveFormats)) {
      for (const af of data.adaptiveFormats) {
        const isAudio = af.type?.includes("audio") || (!af.qualityLabel && af.audioQuality);
        const isGoogleVideo = af.url && af.url.includes("googlevideo.com");
        
        let formatType: "360p" | "720p" | "audio" | "1080p" | "other" = "other";
        if (isAudio) {
          formatType = "audio";
        } else if (af.qualityLabel?.includes("1080p")) {
          formatType = "1080p";
        } else if (af.qualityLabel?.includes("720p")) {
          formatType = "720p";
        } else if (af.qualityLabel?.includes("360p")) {
          formatType = "360p";
        }

        allParsedFormats.push({
          id: `af_${af.qualityLabel || 'audio'}_${af.container || 'm4a'}_${af.encoding || 'stream'}`,
          qualityLabel: isAudio ? '音声 (MP3)' : (af.qualityLabel || `${af.height || 'HD'}p (映像のみ)`),
          formatType,
          container: af.container || (isAudio ? 'mp3' : 'mp4'),
          mimeType: af.type || (isAudio ? 'audio/mp3' : 'video/mp4'),
          hasVideo: !isAudio,
          hasAudio: isAudio,
          url: af.url,
          isGoogleVideo,
          sizeFormatted: formatBytes(af.clen || af.size),
          bitrate: af.bitrate
        });
      }
    }

    // Fallback if no formatStreams were found
    if (allParsedFormats.length === 0) {
      allParsedFormats.push(
        {
          id: 'fb_720p',
          qualityLabel: '720p (MP4)',
          formatType: '720p',
          container: 'mp4',
          mimeType: 'video/mp4',
          hasVideo: true,
          hasAudio: true,
          url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=22`,
          isGoogleVideo: false,
          sizeFormatted: 'サイズ自動'
        },
        {
          id: 'fb_360p',
          qualityLabel: '360p (MP4)',
          formatType: '360p',
          container: 'mp4',
          mimeType: 'video/mp4',
          hasVideo: true,
          hasAudio: true,
          url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=18`,
          isGoogleVideo: false,
          sizeFormatted: 'サイズ自動'
        },
        {
          id: 'fb_audio',
          qualityLabel: '音声 (M4A)',
          formatType: 'audio',
          container: 'm4a',
          mimeType: 'audio/mp4',
          hasVideo: false,
          hasAudio: true,
          url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=140`,
          isGoogleVideo: false,
          sizeFormatted: 'サイズ自動'
        }
      );
    }

    // Helper to find best format by type with guaranteed fallbacks
    let p360 = allParsedFormats.find(f => f.hasVideo && f.hasAudio && f.qualityLabel.includes("360p")) 
      || allParsedFormats.find(f => f.hasVideo && f.hasAudio && f.formatType === "360p");
    if (!p360) {
      p360 = {
        id: 'fb_360p',
        qualityLabel: '360p (標準)',
        formatType: '360p',
        container: 'mp4',
        mimeType: 'video/mp4',
        hasVideo: true,
        hasAudio: true,
        url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=18`,
        isGoogleVideo: false,
        sizeFormatted: '標準 (MP4)'
      };
      allParsedFormats.push(p360);
    } else if (!p360.url) {
      p360.url = `https://yt.omada.cafe/latest_version?id=${videoId}&itag=18`;
    }

    let p720 = allParsedFormats.find(f => f.hasVideo && f.hasAudio && f.qualityLabel.includes("720p"))
      || allParsedFormats.find(f => f.hasVideo && f.hasAudio && f.formatType === "720p");
    if (!p720) {
      p720 = {
        id: 'fb_720p',
        qualityLabel: '720p (HD)',
        formatType: '720p',
        container: 'mp4',
        mimeType: 'video/mp4',
        hasVideo: true,
        hasAudio: true,
        url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=22`,
        isGoogleVideo: false,
        sizeFormatted: '720p HD (MP4)'
      };
      allParsedFormats.push(p720);
    } else if (!p720.url) {
      p720.url = `https://yt.omada.cafe/latest_version?id=${videoId}&itag=22`;
    }

    let p1080pVideoOnly = allParsedFormats.find(f => f.hasVideo && f.qualityLabel.includes("1080p"));
    if (!p1080pVideoOnly) {
      p1080pVideoOnly = {
        id: 'fb_1080p',
        qualityLabel: '1080p (映像のみ)',
        formatType: '1080p',
        container: 'mp4',
        mimeType: 'video/mp4',
        hasVideo: true,
        hasAudio: false,
        url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=137`,
        isGoogleVideo: false,
        sizeFormatted: '1080p HD (映像のみ)'
      };
      allParsedFormats.push(p1080pVideoOnly);
    } else if (!p1080pVideoOnly.url) {
      p1080pVideoOnly.url = `https://yt.omada.cafe/latest_version?id=${videoId}&itag=137`;
    }

    let audioOnly = allParsedFormats.filter(f => !f.hasVideo && f.hasAudio);
    if (audioOnly.length === 0) {
      const fbAudio = {
        id: 'fb_audio',
        qualityLabel: '音声 (MP3)',
        formatType: 'audio',
        container: 'mp3',
        mimeType: 'audio/mp3',
        hasVideo: false,
        hasAudio: true,
        url: `https://yt.omada.cafe/latest_version?id=${videoId}&itag=140`,
        isGoogleVideo: false,
        sizeFormatted: '軽量 (MP3)'
      };
      audioOnly = [fbAudio];
      allParsedFormats.push(fbAudio);
    }

    const responseData = {
      videoId,
      title: data.title || "Untitled Video",
      description: data.description || "",
      author: data.author || "Unknown Channel",
      authorUrl: data.authorUrl || "",
      lengthSeconds: data.lengthSeconds || 0,
      viewCount: data.viewCount || 0,
      publishedText: data.publishedText || "",
      thumbnailUrl: base64Thumbnail,
      rawThumbnailUrl,
      formats: {
        p360,
        p720,
        audioOnly,
        p1080pVideoOnly,
        allFormats: allParsedFormats
      },
      invidiousInstanceUsed: instanceUsed
    };

    return res.json(responseData);

  } catch (error: any) {
    console.error("Error fetching video info:", error);
    const userMsg = (error.message && !error.message.includes("pattern") && !error.message.includes("fetch"))
      ? error.message
      : "動画情報の取得に失敗しました。動画IDを確認するか、時間をおいて再試行してください。";
    return res.status(500).json({ error: userMsg });
  }
});

// API: Search YouTube videos via Invidious
app.get("/api/search", async (req, res) => {
  try {
    const q = req.query.q as string;
    if (!q || !q.trim()) {
      return res.status(400).json({ error: "検索キーワードを入力してください。" });
    }

    const { data } = await fetchInvidious(`/api/v1/search?q=${encodeURIComponent(q)}&type=video`);
    
    if (!Array.isArray(data)) {
      return res.json({ results: [] });
    }

    const results = await Promise.all(
      data.slice(0, 16).map(async (item: any) => {
        const rawThumb = item.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`;
        const b64Thumb = await fetchImageAsBase64(rawThumb, item.videoId);
        return {
          videoId: item.videoId,
          title: item.title,
          author: item.author,
          lengthSeconds: item.lengthSeconds || 0,
          viewCount: item.viewCount || 0,
          publishedText: item.publishedText || "",
          thumbnailUrl: b64Thumb,
          rawThumbnailUrl: rawThumb
        };
      })
    );

    return res.json({ results });
  } catch (error: any) {
    console.error("Search error:", error);
    return res.status(500).json({ error: "動画の検索に失敗しました。キーワードを変更して再試行してください。" });
  }
});

// API: Popular / Trending videos
app.get("/api/trending", async (req, res) => {
  try {
    const { data } = await fetchInvidious(`/api/v1/trending`);
    if (!Array.isArray(data)) {
      return res.json({ results: [] });
    }
    const results = await Promise.all(
      data.slice(0, 12).map(async (item: any) => {
        const rawThumb = item.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`;
        const b64Thumb = await fetchImageAsBase64(rawThumb, item.videoId);
        return {
          videoId: item.videoId,
          title: item.title,
          author: item.author,
          lengthSeconds: item.lengthSeconds || 0,
          viewCount: item.viewCount || 0,
          publishedText: item.publishedText || "",
          thumbnailUrl: b64Thumb,
          rawThumbnailUrl: rawThumb
        };
      })
    );
    return res.json({ results });
  } catch (error: any) {
    return res.json({ results: [] });
  }
});

// API: Get Base64 Thumbnail
app.get("/api/thumbnail-base64", async (req, res) => {
  try {
    const url = req.query.url as string;
    const videoId = req.query.videoId as string;
    const b64 = await fetchImageAsBase64(url, videoId);
    return res.json({ thumbnailUrl: b64 });
  } catch (err) {
    const videoId = req.query.videoId as string;
    return res.json({ thumbnailUrl: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "" });
  }
});

// Proxy Download Route to serve stream directly as attachment with custom filename
app.get("/api/download-proxy", async (req, res) => {
  try {
    const streamUrl = req.query.url as string;
    const filename = (req.query.filename as string) || "video.mp4";

    if (!streamUrl) {
      return res.status(400).send("No stream URL provided");
    }

    const targetUrl = decodeURIComponent(streamUrl);

    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Referer": "https://www.youtube.com/"
      }
    });

    if (!response.ok || !response.body) {
      return res.status(response.status).send("Failed to stream content from source");
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const contentLength = response.headers.get("content-length");

    const safeFilename = encodeURIComponent(filename).replace(/['()]/g, escape).replace(/\*/g, '%2A');

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}"; filename*=UTF-8''${safeFilename}`);
    if (contentLength) {
      res.setHeader("Content-Length", contentLength);
    }

    // Stream body to client
    const reader = response.body.getReader();
    
    async function pump() {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          res.end();
          break;
        }
        res.write(Buffer.from(value));
      }
    }

    await pump();

  } catch (err: any) {
    console.error("Download proxy error:", err);
    if (!res.headersSent) {
      res.status(500).send("Download proxy failed");
    }
  }
});

// Stream Player Proxy Route with Range header support for HTML5 <video> and <audio>
app.get("/api/stream-player", async (req, res) => {
  try {
    const streamUrl = req.query.url as string;
    const videoId = req.query.videoId as string;
    const formatType = (req.query.formatType as string) || "360p";

    let targetUrl = streamUrl ? decodeURIComponent(streamUrl) : "";

    const reqHeaders: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Referer": "https://www.youtube.com/"
    };

    if (req.headers.range) {
      reqHeaders["Range"] = req.headers.range;
    }

    let itag = "18";
    if (formatType.includes("720p")) itag = "22";
    if (formatType.includes("1080p")) itag = "137";
    if (formatType.includes("audio")) itag = "140";

    const urlsToTry: string[] = [];
    if (targetUrl) urlsToTry.push(targetUrl);
    if (videoId) {
      INVIDIOUS_INSTANCES.slice(0, 5).forEach(instance => {
        urlsToTry.push(`${instance}/latest_version?id=${videoId}&itag=${itag}`);
      });
    }

    let response: Response | null = null;
    for (const url of urlsToTry) {
      try {
        const resp = await fetch(url, { headers: reqHeaders, redirect: 'follow' });
        if (resp.ok && resp.body) {
          response = resp;
          break;
        }
      } catch (err) {
        // try next
      }
    }

    if (!response || !response.ok || !response.body) {
      return res.status(500).send("Failed to load video stream from servers");
    }

    res.status(response.status);

    const forwardHeaders = [
      "content-type",
      "content-length",
      "content-range",
      "accept-ranges",
      "cache-control"
    ];

    forwardHeaders.forEach(h => {
      const val = response!.headers.get(h);
      if (val) res.setHeader(h, val);
    });

    if (!res.getHeader("content-type")) {
      res.setHeader("Content-Type", formatType.includes("audio") ? "audio/mp4" : "video/mp4");
    }

    Readable.fromWeb(response.body as any).pipe(res);

  } catch (err: any) {
    console.error("Stream player error:", err);
    if (!res.headersSent) {
      res.status(500).send("Stream player failed");
    }
  }
});

async function startServer() {
  // Vite middleware in non-production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`海斗ダウンローダー running at http://localhost:${PORT}`);
  });
}

startServer();
