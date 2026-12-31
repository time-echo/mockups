"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Mic,
  Paperclip,
  X,
} from "lucide-react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { LetterAttachment } from "@/types/timeecho";
import { cn } from "@/lib/utils";
import { formatAttachmentBytes } from "../utils/attachmentConstraints";

export interface LetterAttachmentsViewerProps {
  attachments?: LetterAttachment[] | null;
  className?: string;
}

export function LetterAttachmentsViewer({
  attachments,
  className,
}: LetterAttachmentsViewerProps) {
  const { t } = useTimeEcho();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const safeAttachments = useMemo(() => attachments ?? [], [attachments]);

  const photos = useMemo(
    () => safeAttachments.filter((a) => a.category === "image"),
    [safeAttachments],
  );
  const videos = useMemo(
    () => safeAttachments.filter((a) => a.category === "video"),
    [safeAttachments],
  );
  const audios = useMemo(
    () => safeAttachments.filter((a) => a.category === "audio"),
    [safeAttachments],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length,
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, photos.length]);

  if (safeAttachments.length === 0) return null;

  const activePhoto =
    lightboxIndex !== null ? photos[lightboxIndex] ?? null : null;

  return (
    <section
      aria-label={t("attachments.viewerTitle")}
      className={cn(
        "paper-sheet rounded-xs border border-crease p-6 sm:p-8 space-y-6 font-letter",
        className,
      )}
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-crease pb-3">
        <div className="flex items-center gap-2">
          <Paperclip size={15} className="text-wax" />
          <h2 className="font-serif-editorial text-xl font-semibold text-foreground">
            {t("attachments.viewerTitle")}
          </h2>
        </div>
        <span className="postmark-stamp text-[10px] py-0.5 px-2.5">
          {t("attachments.countLabel", { count: safeAttachments.length })}
        </span>
      </div>

      {/* Photos Grid */}
      {photos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
            <ImageIcon size={13} className="text-ink" />
            <span>
              {t("attachments.photosHeading")} ({photos.length})
            </span>
          </div>

          <div
            className={cn(
              "grid gap-3",
              photos.length === 1
                ? "grid-cols-1 max-w-md"
                : photos.length === 2
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group relative rounded-xs border border-crease bg-manila/40 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-wax"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-manila/60">
                  {failedIds[photo.id] ? (
                    <div className="w-full h-full flex items-center justify-center p-4 text-xs text-foreground-muted text-center">
                      {t("attachments.errors.loadFailed")}
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.thumbnailUrl || photo.url}
                      alt={photo.filename}
                      loading="lazy"
                      onError={() =>
                        setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                </div>

                <div className="px-3 py-2 flex items-center justify-between gap-2 bg-parchment border-t border-crease">
                  <span className="text-[11px] text-foreground truncate">
                    {photo.filename}
                  </span>
                  <span className="text-[10px] text-foreground-muted shrink-0 inline-flex items-center gap-1">
                    <span>{formatAttachmentBytes(photo.byteSize)}</span>
                    <Maximize2
                      size={11}
                      className="text-ink opacity-70 group-hover:opacity-100"
                    />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Video Player */}
      {videos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
            <Film size={13} className="text-ink" />
            <span>{t("attachments.videoHeading")}</span>
          </div>

          {videos.map((video) => (
            <div
              key={video.id}
              className="archival-folder rounded-xs border border-manila-border overflow-hidden"
            >
              <div className="aspect-video bg-foreground/95 flex items-center justify-center">
                <video
                  src={video.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs border-t border-manila-border">
                <span className="font-semibold text-foreground truncate">
                  {video.filename}
                </span>
                <span className="text-[11px] text-foreground-muted shrink-0">
                  {formatAttachmentBytes(video.byteSize)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Audio / Voice Note Player */}
      {audios.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
            <Mic size={13} className="text-ink" />
            <span>{t("attachments.audioHeading")}</span>
          </div>

          {audios.map((audio) => (
            <div
              key={audio.id}
              className="archival-folder rounded-xs border border-manila-border p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-parchment border border-crease flex items-center justify-center text-wax shrink-0">
                    <Mic size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {audio.filename}
                    </p>
                    <p className="text-[10px] text-foreground-muted uppercase tracking-wider">
                      {t("attachments.voiceNoteLabel")} ·{" "}
                      {formatAttachmentBytes(audio.byteSize)}
                    </p>
                  </div>
                </div>
              </div>

              <audio
                src={audio.url}
                controls
                preload="metadata"
                className="w-full h-10"
              />
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.filename}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-foreground/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full paper-sheet rounded-xs border border-crease overflow-hidden shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-crease bg-manila/60 text-xs">
              <span className="font-semibold text-foreground truncate">
                {activePhoto.filename}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                {photos.length > 1 && (
                  <span className="text-[11px] text-foreground-muted">
                    {lightboxIndex + 1} / {photos.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label={t("attachments.closeLightbox")}
                  className="w-8 h-8 rounded-xs border border-crease bg-parchment hover:border-wax hover:text-wax flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="relative bg-manila/30 flex items-center justify-center max-h-[75vh] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.url}
                alt={activePhoto.filename}
                className="max-h-[75vh] w-auto object-contain"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + photos.length) % photos.length,
                      )
                    }
                    aria-label={t("attachments.prevPhoto")}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-parchment/90 border border-crease hover:border-wax text-foreground flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % photos.length)
                    }
                    aria-label={t("attachments.nextPhoto")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-parchment/90 border border-crease hover:border-wax text-foreground flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function SealedAttachmentsBadge({ count }: { count: number }) {
  const { t } = useTimeEcho();
  if (count <= 0) return null;

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs border border-manila-border bg-manila/60 text-[11px] font-letter text-ink">
      <Lock size={11} />
      <span>{t("attachments.sealedCount", { count })}</span>
    </span>
  );
}

const ALLOWED_INLINE_TAG_PATTERN =
  /<\/?(?:b|strong|i|em|u|p|div|br|ul|ol|li|blockquote)(?:\s*\/)?>/i;

function sanitizeBasicLetterHtml(raw: string): string {
  // Mockup-safe allowlist sanitizer: strip scripts/styles/attributes, keep only basic formatting tags
  return raw
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(\/?)([a-z0-9]+)(?:\s[^>]*)?>/gi, (match, slash, tag) => {
      const lower = String(tag).toLowerCase();
      if (
        [
          "b",
          "strong",
          "i",
          "em",
          "u",
          "p",
          "div",
          "br",
          "ul",
          "ol",
          "li",
          "blockquote",
        ].includes(lower)
      ) {
        return lower === "br" ? "<br />" : `<${slash}${lower}>`;
      }
      return "";
    });
}

const INLINE_MEDIA_TOKEN_REGEX =
  /<figure\s+data-attachment-id="([^"]+)"(?:\s+data-layout="([^"]+)")?\s*><\/figure>/gi;

type InlineMediaLayout = "full" | "square" | "inline-left" | "inline-right";

function normalizeInlineLayout(raw?: string): InlineMediaLayout {
  if (
    raw === "full" ||
    raw === "square" ||
    raw === "inline-left" ||
    raw === "inline-right"
  ) {
    return raw;
  }
  return "full";
}

function getViewerLayoutClass(
  layout: InlineMediaLayout,
  category: LetterAttachment["category"],
): string {
  if (category === "audio") {
    switch (layout) {
      case "inline-left":
        return "w-full sm:w-[46%] sm:float-left sm:mr-5 mb-3 clear-both";
      case "inline-right":
        return "w-full sm:w-[46%] sm:float-right sm:ml-5 mb-3 clear-both";
      case "square":
        return "w-full max-w-sm mx-auto my-3 clear-both";
      case "full":
      default:
        return "w-full my-3 clear-both";
    }
  }

  switch (layout) {
    case "square":
      return "w-full max-w-[280px] mx-auto my-3 clear-both";
    case "inline-left":
      return "w-full sm:w-[44%] sm:float-left sm:mr-5 mb-3 clear-both";
    case "inline-right":
      return "w-full sm:w-[44%] sm:float-right sm:ml-5 mb-3 clear-both";
    case "full":
    default:
      return "w-full my-3 clear-both";
  }
}

export function getUnreferencedAttachments(
  content: string | null | undefined,
  attachments: LetterAttachment[] | null | undefined,
): LetterAttachment[] {
  if (!attachments || attachments.length === 0) return [];
  const text = content ?? "";
  const referenced = new Set<string>();
  const regex = new RegExp(INLINE_MEDIA_TOKEN_REGEX.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    referenced.add(match[1]);
  }
  return attachments.filter((att) => !referenced.has(att.id));
}

export function LetterRichContent({
  content,
  attachments,
  className,
}: {
  content: string | null | undefined;
  attachments?: LetterAttachment[] | null;
  className?: string;
}) {
  const { t } = useTimeEcho();
  const [lightboxPhoto, setLightboxPhoto] = useState<LetterAttachment | null>(
    null,
  );
  const text = content ?? "";

  const attachmentsById = useMemo(() => {
    const map = new Map<string, LetterAttachment>();
    for (const att of attachments ?? []) {
      map.set(att.id, att);
    }
    return map;
  }, [attachments]);

  const segments = useMemo(() => {
    const result: Array<
      | { type: "text"; value: string }
      | { type: "media"; attachment: LetterAttachment; layout: InlineMediaLayout }
    > = [];
    const regex = new RegExp(INLINE_MEDIA_TOKEN_REGEX.source, "gi");
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      const before = text.slice(lastIndex, match.index);
      if (before.trim().length > 0) {
        result.push({ type: "text", value: before });
      }
      const att = attachmentsById.get(match[1]);
      if (att) {
        result.push({
          type: "media",
          attachment: att,
          layout: normalizeInlineLayout(match[2]),
        });
      }
      lastIndex = match.index + match[0].length;
    }

    const tail = text.slice(lastIndex);
    if (tail.trim().length > 0 || result.length === 0) {
      result.push({ type: "text", value: tail });
    }
    return result;
  }, [text, attachmentsById]);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxPhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxPhoto]);

  return (
    <div className={cn("flow-root", className)}>
      {segments.map((segment, idx) => {
        const prevSegment = idx > 0 ? segments[idx - 1] : null;
        if (segment.type === "text") {
          const wrapsBesidePrevMedia =
            prevSegment?.type === "media" &&
            (prevSegment.layout === "inline-left" ||
              prevSegment.layout === "inline-right");
          const hasFormattingMarkup = ALLOWED_INLINE_TAG_PATTERN.test(
            segment.value,
          );
          if (!hasFormattingMarkup) {
            return (
              <div
                key={idx}
                className={cn(
                  "mb-4 whitespace-pre-wrap break-words",
                  !wrapsBesidePrevMedia && "clear-both",
                )}
              >
                {segment.value.trim()}
              </div>
            );
          }
          return (
            <div
              key={idx}
              className={cn(
                "mb-4 break-words space-y-2 [&_blockquote]:border-l-2 [&_blockquote]:border-wax/50 [&_blockquote]:pl-3.5 [&_blockquote]:italic [&_blockquote]:text-foreground-muted [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1",
                !wrapsBesidePrevMedia && "clear-both",
              )}
              dangerouslySetInnerHTML={{
                __html: sanitizeBasicLetterHtml(segment.value),
              }}
            />
          );
        }

        const att = segment.attachment;
        const layoutClass = getViewerLayoutClass(segment.layout, att.category);

        if (att.category === "image") {
          return (
            <figure key={att.id} className={cn("my-2", layoutClass)}>
              <button
                type="button"
                onClick={() => setLightboxPhoto(att)}
                aria-label={att.filename}
                className="group relative block w-full cursor-zoom-in border-none p-0 bg-transparent focus-visible:outline-2 focus-visible:outline-wax"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={att.thumbnailUrl || att.url}
                  alt={att.filename}
                  loading="lazy"
                  className={cn(
                    "w-full rounded-xs shadow-xs block transition-transform duration-200 group-hover:scale-[1.01]",
                    segment.layout === "square"
                      ? "aspect-square object-cover"
                      : "max-h-[420px] object-cover",
                  )}
                />
              </button>
            </figure>
          );
        }

        if (att.category === "video") {
          return (
            <figure key={att.id} className={cn("my-2", layoutClass)}>
              <video
                src={att.url}
                controls
                playsInline
                preload="metadata"
                className={cn(
                  "w-full rounded-xs shadow-xs bg-foreground/95 block",
                  segment.layout === "square"
                    ? "aspect-square object-cover"
                    : "aspect-video object-contain",
                )}
              />
            </figure>
          );
        }

        return (
          <figure key={att.id} className={cn("my-2", layoutClass)}>
            <div className="rounded-full bg-manila/65 px-3 py-2 flex items-center gap-2.5">
              <Mic size={14} className="text-wax shrink-0" />
              <audio
                src={att.url}
                controls
                preload="metadata"
                className="w-full h-8"
              />
            </div>
          </figure>
        );
      })}

      {/* Inline Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.filename}
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-foreground/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full paper-sheet rounded-xs border border-crease overflow-hidden shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-crease bg-manila/60 text-xs font-letter">
              <span className="font-semibold text-foreground truncate">
                {lightboxPhoto.filename}
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label={t("attachments.closeLightbox")}
                className="w-8 h-8 rounded-xs border border-crease bg-parchment hover:border-wax hover:text-wax flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="bg-manila/30 flex items-center justify-center max-h-[75vh] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.filename}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
