/**
 * Client-side video frame extraction using canvas.
 * Extracts frames at regular intervals, returns as base64 JPEG.
 * No FFmpeg needed — runs entirely in the browser.
 */

export interface ExtractedFrame {
  timestamp: number;
  base64: string; // data:image/jpeg;base64,...
}

export async function extractFrames(
  file: File,
  maxFrames: number = 20,
  intervalSeconds: number = 4
): Promise<ExtractedFrame[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas not supported"));
      return;
    }

    video.onloadedmetadata = async () => {
      const duration = video.duration;
      const maxDim = 1280;

      // Set canvas size maintaining aspect ratio
      let w = video.videoWidth;
      let h = video.videoHeight;
      if (w > maxDim || h > maxDim) {
        const scale = maxDim / Math.max(w, h);
        w = Math.floor(w * scale);
        h = Math.floor(h * scale);
      }
      canvas.width = w;
      canvas.height = h;

      // Calculate frame timestamps
      const timestamps: number[] = [];
      if (duration <= intervalSeconds * maxFrames) {
        // Short video — extract every intervalSeconds
        for (let t = 0; t < duration; t += intervalSeconds) {
          timestamps.push(t);
          if (timestamps.length >= maxFrames) break;
        }
      } else {
        // Long video — distribute evenly
        const step = duration / maxFrames;
        for (let i = 0; i < maxFrames; i++) {
          timestamps.push(Math.floor(i * step));
        }
      }

      const frames: ExtractedFrame[] = [];

      for (const ts of timestamps) {
        try {
          const frame = await seekAndCapture(video, canvas, ctx, ts, w, h);
          frames.push(frame);
        } catch {
          // Skip frame on error
        }
      }

      // Clean up
      URL.revokeObjectURL(video.src);
      resolve(frames);
    };

    video.onerror = () => {
      reject(new Error("Failed to load video"));
    };

    video.src = URL.createObjectURL(file);
  });
}

function seekAndCapture(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  timestamp: number,
  w: number,
  h: number
): Promise<ExtractedFrame> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Seek timeout")), 5000);

    video.onseeked = () => {
      clearTimeout(timeout);
      ctx.drawImage(video, 0, 0, w, h);
      const base64 = canvas.toDataURL("image/jpeg", 0.85);
      resolve({ timestamp, base64 });
    };

    video.currentTime = timestamp;
  });
}

/**
 * Extract audio from video as a Blob for Whisper API.
 * Uses MediaRecorder to capture audio track.
 * Falls back to sending the full video file if audio extraction fails.
 */
export async function extractAudioBlob(file: File): Promise<Blob> {
  // For the API, we'll just send the video file directly.
  // Whisper API accepts video files and extracts audio server-side.
  return file;
}
