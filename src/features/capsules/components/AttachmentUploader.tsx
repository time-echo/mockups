"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Mic,
  Paperclip,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { AttachmentCategory, LetterAttachment } from "@/types/timeecho";
import { cn } from "@/lib/utils";
import {
  ATTACHMENT_ACCEPT_ATTRIBUTE,
  ATTACHMENT_LIMITS,
  AttachmentValidationError,
  countAttachmentsByCategory,
  formatAttachmentBytes,
  getDemoAttachments,
  validateAttachmentCandidate,
} from "../utils/attachmentConstraints";

type UploadStatus = "uploading" | "ready" | "error";

interface UploadItem {
  id: string;
  filename: string;
  contentType: string;
  category: AttachmentCategory;
  byteSize: number;
  url: string;
  status: UploadStatus;
  progress: number;
  errorMessage?: string;
  isObjectUrl: boolean;
}

export interface AttachmentUploaderProps {
  attachments: LetterAttachment[];
  onChange: (attachments: LetterAttachment[]) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  className?: string;
  /** Optional demo helper controls for mockup testing */
  showMockupHelpers?: boolean;
}

export function AttachmentUploader({
  attachments,
  onChange,
  onUploadingChange,
  className,
  showMockupHelpers = true,
}: AttachmentUploaderProps) {
  const { t } = useTimeEcho();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map(),
  );
  const objectUrlsRef = useRef<Set<string>>(new Set());

  const [items, setItems] = useState<UploadItem[]>(() =>
    attachments.map((att) => ({
      id: att.id,
      filename: att.filename,
      contentType: att.contentType,
      category: att.category,
      byteSize: att.byteSize,
      url: att.url,
      status: "ready",
      progress: 100,
      isObjectUrl: false,
    })),
  );
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const counts = useMemo(() => countAttachmentsByCategory(items), [items]);
  const isUploading = useMemo(
    () => items.some((item) => item.status === "uploading"),
    [items],
  );
  const isAllCategoriesFull =
    counts.image >= ATTACHMENT_LIMITS.image.maxCount &&
    counts.video >= ATTACHMENT_LIMITS.video.maxCount &&
    counts.audio >= ATTACHMENT_LIMITS.audio.maxCount;

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  const syncReadyAttachments = useCallback(
    (nextItems: UploadItem[]) => {
      const ready: LetterAttachment[] = nextItems
        .filter((item) => item.status === "ready")
        .map((item) => ({
          id: item.id,
          filename: item.filename,
          contentType: item.contentType,
          category: item.category,
          byteSize: item.byteSize,
          url: item.url,
          thumbnailUrl: item.category === "image" ? item.url : undefined,
          createdAt: new Date().toISOString(),
        }));
      onChange(ready);
    },
    [onChange],
  );

  // Clean up any active upload timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearInterval(timer));
      timers.clear();
    };
  }, []);

  const formatValidationMessage = useCallback(
    (err: AttachmentValidationError): string => {
      switch (err.code) {
        case "unsupported_type":
          return t("attachments.errors.unsupportedType", {
            name: err.filename,
          });
        case "file_too_large":
          return t("attachments.errors.tooLarge", {
            name: err.filename,
            max: err.maxSizeLabel || "",
          });
        case "image_limit_reached":
          return t("attachments.errors.imageLimit", {
            max: ATTACHMENT_LIMITS.image.maxCount,
          });
        case "video_limit_reached":
          return t("attachments.errors.videoLimit", {
            max: ATTACHMENT_LIMITS.video.maxCount,
          });
        case "audio_limit_reached":
          return t("attachments.errors.audioLimit", {
            max: ATTACHMENT_LIMITS.audio.maxCount,
          });
      }
    },
    [t],
  );

  const startSimulatedUpload = useCallback(
    (itemId: string, shouldFail: boolean) => {
      const existingTimer = timersRef.current.get(itemId);
      if (existingTimer) clearInterval(existingTimer);

      const timer = setInterval(() => {
        setItems((prev) => {
          let changed = false;
          const next = prev.map((item) => {
            if (item.id !== itemId || item.status !== "uploading") return item;
            changed = true;
            const nextProgress = Math.min(100, item.progress + 22);

            if (shouldFail && nextProgress >= 66) {
              clearInterval(timer);
              timersRef.current.delete(itemId);
              return {
                ...item,
                status: "error" as UploadStatus,
                progress: 64,
                errorMessage: t("attachments.errors.uploadFailed"),
              };
            }

            if (nextProgress >= 100) {
              clearInterval(timer);
              timersRef.current.delete(itemId);
              return {
                ...item,
                status: "ready" as UploadStatus,
                progress: 100,
                errorMessage: undefined,
              };
            }

            return { ...item, progress: nextProgress };
          });

          if (changed) {
            queueMicrotask(() => syncReadyAttachments(next));
          }
          return next;
        });
      }, 180);

      timersRef.current.set(itemId, timer);
    },
    [syncReadyAttachments, t],
  );

  const handleFiles = useCallback(
    (fileList: FileList | File[]) => {
      setValidationError(null);
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const workingItems: Array<{ category: AttachmentCategory }> = [...items];
      const newUploadItems: UploadItem[] = [];
      let firstError: string | null = null;

      for (const file of files) {
        const result = validateAttachmentCandidate(file, workingItems);
        if (!result.ok) {
          if (!firstError) {
            firstError = formatValidationMessage(result.error);
          }
          continue;
        }

        const objectUrl = URL.createObjectURL(file);
        objectUrlsRef.current.add(objectUrl);

        const newItem: UploadItem = {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          filename: file.name,
          contentType: file.type || `${result.category}/*`,
          category: result.category,
          byteSize: file.size,
          url: objectUrl,
          status: "uploading",
          progress: 12,
          isObjectUrl: true,
        };

        workingItems.push({ category: result.category });
        newUploadItems.push(newItem);
      }

      if (firstError) {
        setValidationError(firstError);
      }

      if (newUploadItems.length > 0) {
        setItems((prev) => [...prev, ...newUploadItems]);
        newUploadItems.forEach((item) =>
          startSimulatedUpload(item.id, simulateFailure),
        );
      }
    },
    [items, formatValidationMessage, startSimulatedUpload, simulateFailure],
  );

  const handleRemove = useCallback(
    (itemId: string) => {
      const timer = timersRef.current.get(itemId);
      if (timer) {
        clearInterval(timer);
        timersRef.current.delete(itemId);
      }

      setItems((prev) => {
        const target = prev.find((item) => item.id === itemId);
        if (target?.isObjectUrl && objectUrlsRef.current.has(target.url)) {
          URL.revokeObjectURL(target.url);
          objectUrlsRef.current.delete(target.url);
        }
        const next = prev.filter((item) => item.id !== itemId);
        queueMicrotask(() => syncReadyAttachments(next));
        return next;
      });
      setValidationError(null);
    },
    [syncReadyAttachments],
  );

  const handleRetry = useCallback(
    (itemId: string) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: "uploading",
                progress: 15,
                errorMessage: undefined,
              }
            : item,
        ),
      );
      startSimulatedUpload(itemId, false);
    },
    [startSimulatedUpload],
  );

  const handleLoadDemoMedia = useCallback(() => {
    setValidationError(null);
    const demoItems = getDemoAttachments();
    const working: Array<{ category: AttachmentCategory }> = [...items];
    const toAdd: UploadItem[] = [];

    for (const demo of demoItems) {
      if (items.some((existing) => existing.id === demo.id)) continue;
      const categoryCount = working.filter(
        (w) => w.category === demo.category,
      ).length;
      if (categoryCount >= ATTACHMENT_LIMITS[demo.category].maxCount) continue;

      working.push({ category: demo.category });
      toAdd.push({
        id: demo.id,
        filename: demo.filename,
        contentType: demo.contentType,
        category: demo.category,
        byteSize: demo.byteSize,
        url: demo.url,
        status: "uploading",
        progress: 18,
        isObjectUrl: false,
      });
    }

    if (toAdd.length === 0) {
      setValidationError(t("attachments.errors.demoAlreadyLoaded"));
      return;
    }

    setItems((prev) => [...prev, ...toAdd]);
    toAdd.forEach((item) => startSimulatedUpload(item.id, simulateFailure));
  }, [items, simulateFailure, startSimulatedUpload, t]);

  return (
    <div
      className={cn(
        "space-y-3 border-t border-crease pt-5 font-letter",
        className,
      )}
    >
      {/* Header + Per-Category Counters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <Paperclip size={13} className="text-wax shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t("attachments.editorTitle")}
            </span>
            <span className="text-[10px] text-foreground-muted uppercase tracking-wider">
              {t("recipient.optionalSuffix")}
            </span>
          </div>
          <p className="text-[11px] text-foreground-muted leading-relaxed">
            {t("attachments.editorSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider shrink-0">
          <span
            className={cn(
              "px-2 py-0.5 rounded-xs border inline-flex items-center gap-1",
              counts.image >= ATTACHMENT_LIMITS.image.maxCount
                ? "border-wax/40 bg-wax/10 text-wax"
                : "border-crease bg-manila/50 text-foreground-muted",
            )}
          >
            <ImageIcon size={11} />
            <span>
              {counts.image}/{ATTACHMENT_LIMITS.image.maxCount}{" "}
              {t("attachments.photosShort")}
            </span>
          </span>
          <span
            className={cn(
              "px-2 py-0.5 rounded-xs border inline-flex items-center gap-1",
              counts.video >= ATTACHMENT_LIMITS.video.maxCount
                ? "border-wax/40 bg-wax/10 text-wax"
                : "border-crease bg-manila/50 text-foreground-muted",
            )}
          >
            <Film size={11} />
            <span>
              {counts.video}/{ATTACHMENT_LIMITS.video.maxCount}{" "}
              {t("attachments.videoShort")}
            </span>
          </span>
          <span
            className={cn(
              "px-2 py-0.5 rounded-xs border inline-flex items-center gap-1",
              counts.audio >= ATTACHMENT_LIMITS.audio.maxCount
                ? "border-wax/40 bg-wax/10 text-wax"
                : "border-crease bg-manila/50 text-foreground-muted",
            )}
          >
            <Mic size={11} />
            <span>
              {counts.audio}/{ATTACHMENT_LIMITS.audio.maxCount}{" "}
              {t("attachments.audioShort")}
            </span>
          </span>
        </div>
      </div>

      {/* Dropzone */}
      <div
        role="button"
        tabIndex={isAllCategoriesFull ? -1 : 0}
        aria-disabled={isAllCategoriesFull}
        onClick={() => {
          if (!isAllCategoriesFull) fileInputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if (
            !isAllCategoriesFull &&
            (e.key === "Enter" || e.key === " ")
          ) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isAllCategoriesFull) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!isAllCategoriesFull && e.dataTransfer.files?.length) {
            handleFiles(e.dataTransfer.files);
          }
        }}
        className={cn(
          "rounded-xs border-2 border-dashed p-5 text-center transition-all select-none",
          isAllCategoriesFull
            ? "border-crease/60 bg-manila/20 opacity-60 cursor-not-allowed"
            : isDragging
              ? "border-wax bg-wax/5 cursor-copy"
              : "border-crease bg-manila/35 hover:border-wax/70 hover:bg-manila/60 cursor-pointer",
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT_ATTRIBUTE}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              handleFiles(e.target.files);
            }
            e.target.value = "";
          }}
        />
        <div className="flex flex-col items-center gap-2">
          <div className="w-9 h-9 rounded-full border border-crease bg-parchment flex items-center justify-center text-ink">
            <Upload size={16} />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-foreground">
              {isAllCategoriesFull
                ? t("attachments.allLimitsReached")
                : t("attachments.dropzoneCta")}
            </p>
            <p className="text-[11px] text-foreground-muted">
              {t("attachments.dropzoneHint")}
            </p>
          </div>
        </div>
      </div>

      {/* Mockup-only Demo Helper Bar */}
      {showMockupHelpers && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xs bg-manila/40 border border-manila-border text-[11px]">
          <button
            type="button"
            onClick={handleLoadDemoMedia}
            className="text-ink hover:text-wax font-semibold underline underline-offset-2 cursor-pointer bg-transparent border-none p-0"
          >
            {t("attachments.loadDemoMedia")}
          </button>
          <label className="inline-flex items-center gap-1.5 text-foreground-muted cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="accent-wax"
            />
            <span>{t("attachments.simulateErrorToggle")}</span>
          </label>
        </div>
      )}

      {/* Validation Error Banner */}
      {validationError && (
        <div
          role="alert"
          className="rounded-xs border border-wax/40 bg-wax/5 px-3.5 py-2.5 text-xs text-wax flex items-start justify-between gap-2 animate-fade-in"
        >
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            aria-label={t("attachments.dismissError")}
            className="text-wax/80 hover:text-wax cursor-pointer bg-transparent border-none p-0.5"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Preview Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {items.map((item) => (
            <div
              key={item.id}
              className={cn(
                "paper-sheet rounded-xs border overflow-hidden flex flex-col justify-between transition-colors",
                item.status === "error"
                  ? "border-wax bg-wax/5"
                  : "border-crease",
              )}
            >
              {/* Media Preview Surface */}
              <div className="relative h-28 bg-manila/60 border-b border-crease flex items-center justify-center overflow-hidden">
                {item.category === "image" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.filename}
                    className="w-full h-full object-cover"
                  />
                )}

                {item.category === "video" && (
                  <video
                    src={item.url}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                  />
                )}

                {item.category === "audio" && (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-3 bg-manila/70">
                    <div className="w-9 h-9 rounded-full bg-parchment border border-manila-border flex items-center justify-center text-wax">
                      <Mic size={16} />
                    </div>
                    {item.status === "ready" && (
                      <audio
                        src={item.url}
                        controls
                        preload="metadata"
                        className="w-full h-8"
                      />
                    )}
                  </div>
                )}

                {/* Category Pill */}
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-xs bg-parchment/90 border border-crease text-[9px] uppercase tracking-wider font-semibold text-ink">
                  {item.category === "image"
                    ? t("attachments.photoBadge")
                    : item.category === "video"
                      ? t("attachments.videoBadge")
                      : t("attachments.audioBadge")}
                </span>

                {/* Remove Button */}
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label={t("attachments.removeAria", {
                    name: item.filename,
                  })}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-parchment/95 border border-crease text-foreground hover:text-wax hover:border-wax flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Metadata & Status Footer */}
              <div className="p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className="text-[11px] font-semibold text-foreground truncate"
                    title={item.filename}
                  >
                    {item.filename}
                  </p>
                  <span className="text-[10px] text-foreground-muted shrink-0">
                    {formatAttachmentBytes(item.byteSize)}
                  </span>
                </div>

                {item.status === "uploading" && (
                  <div className="space-y-1">
                    <div className="w-full h-1.5 bg-manila rounded-full overflow-hidden">
                      <div
                        className="h-full bg-wax transition-all duration-150"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-foreground-muted">
                      {t("attachments.uploading", { percent: item.progress })}
                    </p>
                  </div>
                )}

                {item.status === "ready" && (
                  <p className="text-[10px] text-fulfilled font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 size={11} />
                    <span>{t("attachments.ready")}</span>
                  </p>
                )}

                {item.status === "error" && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] text-wax leading-snug">
                      {item.errorMessage || t("attachments.errors.uploadFailed")}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRetry(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-wax hover:bg-wax-hover text-on-wax text-[10px] font-semibold uppercase tracking-wider cursor-pointer border-none"
                    >
                      <RefreshCw size={10} />
                      <span>{t("attachments.retry")}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
