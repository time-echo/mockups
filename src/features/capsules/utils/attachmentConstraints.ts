import { AttachmentCategory, LetterAttachment } from "@/types/timeecho";

export const ATTACHMENT_LIMITS = {
  image: {
    maxCount: 5,
    maxBytes: 10 * 1024 * 1024, // 10 MB
    mimeTypes: ["image/jpeg", "image/png", "image/webp"] as readonly string[],
    extensions: [".jpg", ".jpeg", ".png", ".webp"] as readonly string[],
    maxSizeLabel: "10 MB",
  },
  video: {
    maxCount: 1,
    maxBytes: 50 * 1024 * 1024, // 50 MB
    mimeTypes: ["video/mp4", "video/webm"] as readonly string[],
    extensions: [".mp4", ".webm"] as readonly string[],
    maxSizeLabel: "50 MB",
  },
  audio: {
    maxCount: 1,
    maxBytes: 15 * 1024 * 1024, // 15 MB
    mimeTypes: [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/x-wav",
      "audio/mp4",
      "audio/x-m4a",
      "audio/m4a",
    ] as readonly string[],
    extensions: [".mp3", ".wav", ".m4a"] as readonly string[],
    maxSizeLabel: "15 MB",
  },
} as const;

export const MAX_TOTAL_ATTACHMENTS =
  ATTACHMENT_LIMITS.image.maxCount +
  ATTACHMENT_LIMITS.video.maxCount +
  ATTACHMENT_LIMITS.audio.maxCount;

export const ATTACHMENT_ACCEPT_ATTRIBUTE = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/wav",
  "audio/mp4",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".mp4",
  ".webm",
  ".mp3",
  ".wav",
  ".m4a",
].join(",");

export type AttachmentValidationErrorCode =
  | "unsupported_type"
  | "file_too_large"
  | "image_limit_reached"
  | "video_limit_reached"
  | "audio_limit_reached";

export interface AttachmentValidationError {
  code: AttachmentValidationErrorCode;
  filename: string;
  category?: AttachmentCategory;
  maxSizeLabel?: string;
}

export function classifyAttachmentFile(file: {
  type?: string;
  name: string;
}): AttachmentCategory | null {
  const mime = (file.type || "").toLowerCase().trim();
  const lowerName = file.name.toLowerCase();

  for (const category of ["image", "video", "audio"] as const) {
    const rules = ATTACHMENT_LIMITS[category];
    const mimeMatch = mime !== "" && rules.mimeTypes.includes(mime);
    const extMatch = rules.extensions.some((ext) => lowerName.endsWith(ext));
    if (mimeMatch || (mime === "" && extMatch) || extMatch) {
      // Ensure spoofed mime doesn't bypass: if mime is provided, require mime match
      if (mime !== "" && !mimeMatch) {
        continue;
      }
      return category;
    }
  }

  return null;
}

export function countAttachmentsByCategory(
  items: Array<{ category: AttachmentCategory }>,
): Record<AttachmentCategory, number> {
  return items.reduce(
    (acc, item) => {
      acc[item.category] += 1;
      return acc;
    },
    { image: 0, video: 0, audio: 0 },
  );
}

export function validateAttachmentCandidate(
  file: { name: string; type?: string; size: number },
  existing: Array<{ category: AttachmentCategory }>,
):
  | { ok: true; category: AttachmentCategory }
  | { ok: false; error: AttachmentValidationError } {
  const category = classifyAttachmentFile(file);
  if (!category) {
    return {
      ok: false,
      error: {
        code: "unsupported_type",
        filename: file.name,
      },
    };
  }

  const rules = ATTACHMENT_LIMITS[category];
  if (file.size > rules.maxBytes) {
    return {
      ok: false,
      error: {
        code: "file_too_large",
        filename: file.name,
        category,
        maxSizeLabel: rules.maxSizeLabel,
      },
    };
  }

  const counts = countAttachmentsByCategory(existing);
  if (counts[category] >= rules.maxCount) {
    const code: AttachmentValidationErrorCode =
      category === "image"
        ? "image_limit_reached"
        : category === "video"
          ? "video_limit_reached"
          : "audio_limit_reached";
    return {
      ok: false,
      error: {
        code,
        filename: file.name,
        category,
      },
    };
  }

  return { ok: true, category };
}

export function formatAttachmentBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

// ============================================================================
// Offline-safe Archival Demo Attachments for Mockups & Storybook
// ============================================================================

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const DEMO_PHOTO_LISBON = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e9dcc8"/>
      <stop offset="60%" stop-color="#f3e9d8"/>
      <stop offset="100%" stop-color="#d8b998"/>
    </linearGradient>
  </defs>
  <rect width="800" height="540" fill="url(#sky)"/>
  <circle cx="620" cy="135" r="54" fill="#d97b54" opacity="0.72"/>
  <path d="M0 350 Q200 280 420 330 T800 315 L800 540 L0 540 Z" fill="#c79b73"/>
  <path d="M0 390 Q240 340 500 395 T800 375 L800 540 L0 540 Z" fill="#8e2818" opacity="0.75"/>
  <rect x="95" y="255" width="90" height="145" rx="3" fill="#faf9f5" stroke="#2c485e" stroke-width="3"/>
  <rect x="195" y="220" width="110" height="180" rx="3" fill="#efece3" stroke="#2c485e" stroke-width="3"/>
  <polygon points="190,220 250,170 310,220" fill="#8e2818"/>
  <rect x="315" y="265" width="85" height="135" rx="3" fill="#faf9f5" stroke="#2c485e" stroke-width="3"/>
  <g fill="#2c485e" opacity="0.65">
    <rect x="115" y="280" width="18" height="24"/>
    <rect x="148" y="280" width="18" height="24"/>
    <rect x="220" y="250" width="22" height="28"/>
    <rect x="260" y="250" width="22" height="28"/>
    <rect x="220" y="300" width="22" height="28"/>
    <rect x="260" y="300" width="22" height="28"/>
  </g>
  <text x="44" y="492" font-family="Georgia, serif" font-size="22" fill="#faf9f5" opacity="0.92" font-style="italic">Alfama rooftops — October afternoon</text>
</svg>
`);

const DEMO_PHOTO_COFFEE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
  <rect width="800" height="540" fill="#efece3"/>
  <rect x="40" y="40" width="720" height="460" rx="6" fill="#faf9f5" stroke="#d5cebd" stroke-width="3"/>
  <line x1="90" y1="140" x2="710" y2="140" stroke="#d8d2c2" stroke-width="1.5"/>
  <line x1="90" y1="200" x2="710" y2="200" stroke="#d8d2c2" stroke-width="1.5"/>
  <line x1="90" y1="260" x2="710" y2="260" stroke="#d8d2c2" stroke-width="1.5"/>
  <line x1="90" y1="320" x2="710" y2="320" stroke="#d8d2c2" stroke-width="1.5"/>
  <line x1="90" y1="380" x2="710" y2="380" stroke="#d8d2c2" stroke-width="1.5"/>
  <circle cx="545" cy="270" r="108" fill="#e6dfd1" stroke="#c8beaa" stroke-width="3"/>
  <circle cx="545" cy="270" r="82" fill="#5b3423"/>
  <circle cx="535" cy="260" r="64" fill="#73452f" opacity="0.55"/>
  <path d="M648 242 C690 242 690 298 648 298" fill="none" stroke="#c8beaa" stroke-width="14" stroke-linecap="round"/>
  <rect x="120" y="165" width="235" height="205" rx="4" fill="#faf9f5" stroke="#2c485e" stroke-width="2.5" transform="rotate(-4 237 267)"/>
  <circle cx="290" cy="310" r="24" fill="#8e2818"/>
  <text x="145" y="235" font-family="Courier New, monospace" font-size="16" fill="#2c485e">NOTE TO FUTURE</text>
  <text x="145" y="268" font-family="Georgia, serif" font-size="20" fill="#1c1f26" font-style="italic">Keep the quiet</text>
  <text x="145" y="294" font-family="Georgia, serif" font-size="20" fill="#1c1f26" font-style="italic">mornings sacred.</text>
</svg>
`);

// Tiny valid 1.5-second warm chime WAV (8kHz 8-bit mono PCM) generated lazily for offline audio playback
let cachedDemoWavUrl: string | null = null;
export function getDemoAudioDataUrl(): string {
  if (cachedDemoWavUrl) return cachedDemoWavUrl;
  const sampleRate = 8000;
  const durationSec = 2;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * 1.8);
    // Warm C-major chord chime (C4 + E4 + G4)
    const wave =
      (Math.sin(2 * Math.PI * 261.63 * t) * 0.45 +
        Math.sin(2 * Math.PI * 329.63 * t) * 0.35 +
        Math.sin(2 * Math.PI * 392.0 * t) * 0.2) *
      env;
    view.setUint8(44 + i, Math.max(0, Math.min(255, Math.round(128 + wave * 64))));
  }

  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  cachedDemoWavUrl = `data:audio/wav;base64,${base64}`;
  return cachedDemoWavUrl;
}

export function getDemoAttachments(): LetterAttachment[] {
  return [
    {
      id: "att-demo-photo-1",
      filename: "alfama-rooftops.jpg",
      contentType: "image/jpeg",
      category: "image",
      byteSize: 2_480_120,
      url: DEMO_PHOTO_LISBON,
      thumbnailUrl: DEMO_PHOTO_LISBON,
      createdAt: "2025-10-12T16:40:00.000Z",
    },
    {
      id: "att-demo-photo-2",
      filename: "morning-coffee-notes.png",
      contentType: "image/png",
      category: "image",
      byteSize: 1_845_300,
      url: DEMO_PHOTO_COFFEE,
      thumbnailUrl: DEMO_PHOTO_COFFEE,
      createdAt: "2025-10-12T16:41:00.000Z",
    },
    {
      id: "att-demo-audio-1",
      filename: "voice-note-from-lisbon.wav",
      contentType: "audio/wav",
      category: "audio",
      byteSize: 1_620_000,
      url: getDemoAudioDataUrl(),
      durationSeconds: 2,
      createdAt: "2025-10-12T16:42:00.000Z",
    },
  ];
}
