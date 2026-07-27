export interface VideoFormat {
  id: string;
  qualityLabel: string;
  formatType: '360p' | '720p' | 'audio' | '1080p' | 'other';
  container: string;
  mimeType: string;
  hasVideo: boolean;
  hasAudio: boolean;
  url: string; // googlevideo or stream URL
  isGoogleVideo: boolean;
  sizeFormatted?: string;
  bitrate?: number;
}

export interface VideoInfo {
  videoId: string;
  title: string;
  description: string;
  author: string;
  authorUrl?: string;
  lengthSeconds: number;
  viewCount: number;
  publishedText?: string;
  thumbnailUrl: string;
  formats: {
    p360?: VideoFormat;
    p720?: VideoFormat;
    audioOnly?: VideoFormat[];
    p1080pVideoOnly?: VideoFormat;
    allFormats: VideoFormat[];
  };
  invidiousInstanceUsed: string;
}

export interface SearchResult {
  videoId: string;
  title: string;
  author: string;
  lengthSeconds: number;
  viewCount: number;
  publishedText: string;
  thumbnailUrl: string;
}

export interface DownloadHistoryItem {
  id: string;
  videoId: string;
  title: string;
  thumbnailUrl: string;
  quality: string;
  downloadedAt: string;
  action: 'download' | 'play';
  url: string;
}
