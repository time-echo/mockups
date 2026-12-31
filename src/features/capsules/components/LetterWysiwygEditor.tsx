"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlignLeft,
  AlignRight,
  Bold,
  Film,
  GripVertical,
  Image as ImageIcon,
  Italic,
  List,
  Mic,
  Quote,
  RectangleHorizontal,
  RefreshCw,
  Smile,
  Square,
  Underline,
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
  validateAttachmentCandidate,
  getDemoAttachments,
} from "../utils/attachmentConstraints";

type UploadStatus = "uploading" | "ready" | "error";

export type MediaLayout = "full" | "square" | "inline-left" | "inline-right";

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

type EditorBlock =
  | { id: string; type: "text"; html: string }
  | { id: string; type: "media"; attachmentId: string; layout: MediaLayout };

const BLOCK_DRAG_MIME = "application/x-timeecho-block-id";

const INLINE_MEDIA_TOKEN_REGEX =
  /<figure\s+data-attachment-id="([^"]+)"(?:\s+data-layout="([^"]+)")?\s*><\/figure>/gi;

const EMOJI_GROUPS: Array<{ label: string; emojis: string[] }> = [
  {
    label: "❤️",
    emojis: [
      "❤️",
      "🥹",
      "😊",
      "🥰",
      "✨",
      "🙏",
      "💛",
      "🤍",
      "🤗",
      "😌",
      "💫",
      "🫶",
    ],
  },
  {
    label: "🎉",
    emojis: [
      "🎉",
      "🎂",
      "🎓",
      "🥂",
      "💌",
      "🕯️",
      "🎁",
      "🌟",
      "🏆",
      "💍",
      "🎈",
      "🎶",
    ],
  },
  {
    label: "☕",
    emojis: [
      "☕",
      "🌧️",
      "🌅",
      "🌙",
      "🍂",
      "🌸",
      "🌿",
      "✈️",
      "🏔️",
      "🌊",
      "📷",
      "⏳",
    ],
  },
];

function normalizeLayout(raw?: string): MediaLayout {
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

export function stripHtmlToPlainText(html: string): string {
  if (!html) return "";
  return html
    .replace(INLINE_MEDIA_TOKEN_REGEX, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function makeBlockId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function parseContentToBlocks(
  content: string,
  attachments: LetterAttachment[],
): EditorBlock[] {
  const blocks: EditorBlock[] = [];
  const referencedIds = new Set<string>();
  const regex = new RegExp(INLINE_MEDIA_TOKEN_REGEX.source, "gi");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const before = content.slice(lastIndex, match.index);
    if (before.trim().length > 0 || blocks.length === 0) {
      blocks.push({ id: makeBlockId("txt"), type: "text", html: before });
    }
    const attachmentId = match[1];
    const layout = normalizeLayout(match[2]);
    referencedIds.add(attachmentId);
    blocks.push({
      id: makeBlockId("med"),
      type: "media",
      attachmentId,
      layout,
    });
    lastIndex = match.index + match[0].length;
  }

  const tail = content.slice(lastIndex);
  if (tail.trim().length > 0 || blocks.length === 0) {
    blocks.push({ id: makeBlockId("txt"), type: "text", html: tail });
  } else if (blocks[blocks.length - 1]?.type === "media") {
    blocks.push({ id: makeBlockId("txt"), type: "text", html: "" });
  }

  for (const att of attachments) {
    if (!referencedIds.has(att.id)) {
      blocks.push({
        id: makeBlockId("med"),
        type: "media",
        attachmentId: att.id,
        layout: "full",
      });
      blocks.push({ id: makeBlockId("txt"), type: "text", html: "" });
    }
  }

  return blocks;
}

function serializeBlocksToContent(blocks: EditorBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === "text") {
      if (stripHtmlToPlainText(block.html).length > 0) {
        parts.push(block.html);
      }
    } else {
      parts.push(
        `<figure data-attachment-id="${block.attachmentId}" data-layout="${block.layout}"></figure>`,
      );
    }
  }
  return parts.join("\n");
}

function getLayoutWrapperClass(
  layout: MediaLayout,
  category: AttachmentCategory,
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

interface TextBlockSurfaceProps {
  html: string;
  placeholder?: string;
  minHeightClass?: string;
  inputId?: string;
  ariaDescribedBy?: string;
  hasError?: boolean;
  onFocus: () => void;
  onInputHtml: (nextHtml: string) => void;
  onPasteFiles: (files: File[]) => void;
  registerElement: (el: HTMLDivElement | null) => void;
}

function TextBlockSurface({
  html,
  placeholder,
  minHeightClass,
  inputId,
  ariaDescribedBy,
  hasError,
  onFocus,
  onInputHtml,
  onPasteFiles,
  registerElement,
}: TextBlockSurfaceProps) {
  const localRef = useRef<HTMLDivElement | null>(null);
  const lastHtmlRef = useRef<string>(html);

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    if (el.innerHTML !== html && html !== lastHtmlRef.current) {
      el.innerHTML = html;
      lastHtmlRef.current = html;
    }
  }, [html]);

  useEffect(() => {
    const el = localRef.current;
    if (el && html && el.innerHTML !== html) {
      el.innerHTML = html;
      lastHtmlRef.current = html;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isEmpty = stripHtmlToPlainText(html).length === 0;

  return (
    <div className="relative">
      {isEmpty && placeholder && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 font-letter text-base sm:text-sm leading-loose text-foreground-muted/50 whitespace-pre-wrap"
        >
          {placeholder}
        </div>
      )}
      <div
        id={inputId}
        ref={(el) => {
          localRef.current = el;
          registerElement(el);
        }}
        role="textbox"
        aria-multiline="true"
        aria-invalid={hasError}
        aria-describedby={ariaDescribedBy}
        contentEditable
        suppressContentEditableWarning
        onFocus={onFocus}
        onInput={(e) => {
          const next = e.currentTarget.innerHTML;
          const cleaned = stripHtmlToPlainText(next).length === 0 ? "" : next;
          lastHtmlRef.current = cleaned;
          onInputHtml(cleaned);
        }}
        onPaste={(e) => {
          const pastedFiles = Array.from(e.clipboardData?.files || []);
          if (pastedFiles.length > 0) {
            e.preventDefault();
            onPasteFiles(pastedFiles);
          }
        }}
        className={cn(
          "outline-none font-letter text-base sm:text-sm leading-loose text-foreground break-words [&_blockquote]:border-l-2 [&_blockquote]:border-wax/50 [&_blockquote]:pl-3.5 [&_blockquote]:italic [&_blockquote]:text-foreground-muted [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1",
          minHeightClass,
        )}
      />
    </div>
  );
}

export interface LetterWysiwygEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  attachments: LetterAttachment[];
  onAttachmentsChange: (attachments: LetterAttachment[]) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  placeholder?: string;
  minHeightClass?: string;
  hasError?: boolean;
  ariaDescribedBy?: string;
  showMockupHelpers?: boolean;
  className?: string;
}

export function LetterWysiwygEditor({
  id,
  value,
  onChange,
  attachments,
  onAttachmentsChange,
  onUploadingChange,
  placeholder,
  minHeightClass = "min-h-[200px]",
  hasError = false,
  ariaDescribedBy,
  showMockupHelpers = true,
  className,
}: LetterWysiwygEditorProps) {
  const { t } = useTimeEcho();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiPopoverRef = useRef<HTMLDivElement>(null);
  const textBlockRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const timersRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map(),
  );
  const objectUrlsRef = useRef<Set<string>>(new Set());

  const [acceptFilter, setAcceptFilter] = useState<string>(
    ATTACHMENT_ACCEPT_ATTRIBUTE,
  );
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
  const [blocks, setBlocks] = useState<EditorBlock[]>(() =>
    parseContentToBlocks(value, attachments),
  );
  const [activeTextBlockId, setActiveTextBlockId] = useState<string | null>(
    () => {
      const firstText = blocks.find((b) => b.type === "text");
      return firstText ? firstText.id : null;
    },
  );
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [dropSlotIndex, setDropSlotIndex] = useState<number | null>(null);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const blockContainerRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [activeEmojiGroup, setActiveEmojiGroup] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const itemsById = useMemo(() => {
    const map = new Map<string, UploadItem>();
    for (const item of items) map.set(item.id, item);
    return map;
  }, [items]);

  const counts = useMemo(() => countAttachmentsByCategory(items), [items]);
  const isUploading = useMemo(
    () => items.some((item) => item.status === "uploading"),
    [items],
  );

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearInterval(timer));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!isEmojiOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        emojiPopoverRef.current &&
        !emojiPopoverRef.current.contains(e.target as Node)
      ) {
        setIsEmojiOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isEmojiOpen]);

  const emitBlocks = useCallback(
    (nextBlocks: EditorBlock[]) => {
      onChange(serializeBlocksToContent(nextBlocks));
    },
    [onChange],
  );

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
      onAttachmentsChange(ready);
    },
    [onAttachmentsChange],
  );

  const updateTextBlock = useCallback(
    (blockId: string, nextHtml: string) => {
      setBlocks((prev) => {
        const next = prev.map((b) =>
          b.id === blockId && b.type === "text" ? { ...b, html: nextHtml } : b,
        );
        queueMicrotask(() => emitBlocks(next));
        return next;
      });
    },
    [emitBlocks],
  );

  const applyFormat = useCallback(
    (
      command:
        | "bold"
        | "italic"
        | "underline"
        | "insertUnorderedList"
        | "formatBlock"
        | "insertText",
      arg?: string,
    ) => {
      const targetId =
        activeTextBlockId ||
        blocks.find((b) => b.type === "text")?.id ||
        null;
      if (!targetId) return;
      const el = textBlockRefs.current.get(targetId);
      el?.focus();
      if (
        typeof document !== "undefined" &&
        typeof document.execCommand === "function"
      ) {
        document.execCommand(command, false, arg);
      } else if (command === "insertText" && el && arg) {
        el.innerHTML += arg;
      }
      if (el) {
        const cleaned =
          stripHtmlToPlainText(el.innerHTML).length === 0 ? "" : el.innerHTML;
        updateTextBlock(targetId, cleaned);
      }
    },
    [activeTextBlockId, blocks, updateTextBlock],
  );

  const handleInsertEmoji = useCallback(
    (emoji: string) => {
      applyFormat("insertText", emoji);
      setIsEmojiOpen(false);
    },
    [applyFormat],
  );

  const insertMediaBlocksAfterActive = useCallback(
    (attachmentIds: string[]) => {
      if (attachmentIds.length === 0) return;

      let nextFocusTextId: string | null = null;
      setBlocks((prev) => {
        let insertIndex = prev.findIndex((b) => b.id === activeTextBlockId);
        if (insertIndex === -1) {
          insertIndex = prev.length - 1;
        }

        const inserted: EditorBlock[] = attachmentIds.map((attachmentId) => ({
          id: makeBlockId("med"),
          type: "media",
          attachmentId,
          layout: "full",
        }));

        const nextBlockAfter = prev[insertIndex + 1];
        if (!nextBlockAfter || nextBlockAfter.type !== "text") {
          const trailingTextId = makeBlockId("txt");
          nextFocusTextId = trailingTextId;
          inserted.push({ id: trailingTextId, type: "text", html: "" });
        } else {
          nextFocusTextId = nextBlockAfter.id;
        }

        const next = [
          ...prev.slice(0, insertIndex + 1),
          ...inserted,
          ...prev.slice(insertIndex + 1),
        ];
        queueMicrotask(() => emitBlocks(next));
        return next;
      });

      if (nextFocusTextId) {
        const focusId = nextFocusTextId;
        setActiveTextBlockId(focusId);
        requestAnimationFrame(() => {
          textBlockRefs.current.get(focusId)?.focus();
        });
      }
    },
    [activeTextBlockId, emitBlocks],
  );

  const reorderBlockToSlot = useCallback(
    (sourceBlockId: string, slotIndex: number) => {
      setBlocks((prev) => {
        const sourceIdx = prev.findIndex((b) => b.id === sourceBlockId);
        if (sourceIdx === -1) return prev;
        if (slotIndex === sourceIdx || slotIndex === sourceIdx + 1) return prev;

        const copy = [...prev];
        const [moved] = copy.splice(sourceIdx, 1);
        const adjustedSlot =
          sourceIdx < slotIndex ? slotIndex - 1 : slotIndex;
        const clampedSlot = Math.max(0, Math.min(copy.length, adjustedSlot));
        copy.splice(clampedSlot, 0, moved);

        // Keep at least one empty text block at the end if media is last,
        // and collapse redundant consecutive empty text blocks.
        const normalized: EditorBlock[] = [];
        for (const block of copy) {
          const prevBlock = normalized[normalized.length - 1];
          if (
            block.type === "text" &&
            prevBlock?.type === "text" &&
            stripHtmlToPlainText(block.html).length === 0
          ) {
            continue;
          }
          normalized.push(block);
        }
        if (normalized[normalized.length - 1]?.type === "media") {
          normalized.push({ id: makeBlockId("txt"), type: "text", html: "" });
        }

        queueMicrotask(() => emitBlocks(normalized));
        return normalized;
      });
    },
    [emitBlocks],
  );

  const setMediaLayout = useCallback(
    (blockId: string, layout: MediaLayout) => {
      setBlocks((prev) => {
        const idx = prev.findIndex((b) => b.id === blockId);
        if (idx === -1) return prev;

        const copy = prev.map((b) =>
          b.id === blockId && b.type === "media" ? { ...b, layout } : b,
        );

        // When choosing inline-left or inline-right, if there is no text after
        // this media block but there IS text right before it, move the media
        // right before that text block so prose wraps beside it immediately.
        if (layout === "inline-left" || layout === "inline-right") {
          const nextBlock = copy[idx + 1];
          const prevBlock = copy[idx - 1];
          const nextHasText =
            nextBlock?.type === "text" &&
            stripHtmlToPlainText(nextBlock.html).length > 0;
          const prevHasText =
            prevBlock?.type === "text" &&
            stripHtmlToPlainText(prevBlock.html).length > 0;

          if (!nextHasText && prevHasText) {
            const [moved] = copy.splice(idx, 1);
            copy.splice(idx - 1, 0, moved);
          }
        }

        queueMicrotask(() => emitBlocks(copy));
        return copy;
      });
    },
    [emitBlocks],
  );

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
      }, 170);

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

        newUploadItems.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          filename: file.name,
          contentType: file.type || `${result.category}/*`,
          category: result.category,
          byteSize: file.size,
          url: objectUrl,
          status: "uploading",
          progress: 14,
          isObjectUrl: true,
        });
        workingItems.push({ category: result.category });
      }

      if (firstError) {
        setValidationError(firstError);
      }

      if (newUploadItems.length > 0) {
        setItems((prev) => [...prev, ...newUploadItems]);
        insertMediaBlocksAfterActive(newUploadItems.map((i) => i.id));
        newUploadItems.forEach((item) =>
          startSimulatedUpload(item.id, simulateFailure),
        );
      }
    },
    [
      items,
      formatValidationMessage,
      insertMediaBlocksAfterActive,
      startSimulatedUpload,
      simulateFailure,
    ],
  );

  const openPickerFor = useCallback((category: AttachmentCategory) => {
    const acceptByCategory: Record<AttachmentCategory, string> = {
      image: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
      video: "video/mp4,video/webm,.mp4,.webm",
      audio: "audio/mpeg,audio/wav,audio/mp4,.mp3,.wav,.m4a",
    };
    setAcceptFilter(acceptByCategory[category]);
    requestAnimationFrame(() => {
      fileInputRef.current?.click();
    });
  }, []);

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

      setBlocks((prev) => {
        const filtered = prev.filter(
          (b) => !(b.type === "media" && b.attachmentId === itemId),
        );
        const normalized: EditorBlock[] = [];
        for (const block of filtered) {
          const prevBlock = normalized[normalized.length - 1];
          if (
            block.type === "text" &&
            prevBlock?.type === "text" &&
            stripHtmlToPlainText(block.html).length === 0
          ) {
            continue;
          }
          normalized.push(block);
        }
        if (normalized.length === 0) {
          normalized.push({ id: makeBlockId("txt"), type: "text", html: "" });
        }
        queueMicrotask(() => emitBlocks(normalized));
        return normalized;
      });

      setValidationError(null);
    },
    [syncReadyAttachments, emitBlocks],
  );

  const handleRetry = useCallback(
    (itemId: string) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: "uploading",
                progress: 16,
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
    insertMediaBlocksAfterActive(toAdd.map((i) => i.id));
    toAdd.forEach((item) => startSimulatedUpload(item.id, simulateFailure));
  }, [
    items,
    simulateFailure,
    insertMediaBlocksAfterActive,
    startSimulatedUpload,
    t,
  ]);

  const firstTextBlockId = useMemo(
    () => blocks.find((b) => b.type === "text")?.id ?? null,
    [blocks],
  );

  const hasAnyContent = useMemo(
    () =>
      items.length > 0 ||
      blocks.some(
        (b) => b.type === "text" && stripHtmlToPlainText(b.html).length > 0,
      ),
    [items.length, blocks],
  );

  const isInternalBlockDrag = (dt: DataTransfer | null): boolean =>
    Boolean(dt && Array.from(dt.types).includes(BLOCK_DRAG_MIME));

  const computeDropSlotFromY = useCallback(
    (clientY: number): number => {
      for (let i = 0; i < blocks.length; i += 1) {
        const el = blockContainerRefs.current.get(blocks[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const midpoint = rect.top + rect.height / 2;
        if (clientY < midpoint) {
          return i;
        }
      }
      return blocks.length;
    },
    [blocks],
  );

  const draggingSourceIndex = useMemo(
    () =>
      draggingBlockId
        ? blocks.findIndex((b) => b.id === draggingBlockId)
        : -1,
    [blocks, draggingBlockId],
  );

  const activeDropSlot =
    draggingBlockId !== null &&
    dropSlotIndex !== null &&
    dropSlotIndex !== draggingSourceIndex &&
    dropSlotIndex !== draggingSourceIndex + 1
      ? dropSlotIndex
      : null;

  const renderDropRail = (slotIdx: number) => {
    if (activeDropSlot !== slotIdx) return null;
    return (
      <div
        aria-hidden="true"
        className="clear-both relative my-1.5 flex items-center pointer-events-none"
      >
        <span className="w-2 h-2 rounded-full bg-wax shrink-0 -ml-1 shadow-xs" />
        <span className="h-[2.5px] w-full bg-wax rounded-full" />
      </div>
    );
  };

  return (
    <div
      onDragOver={(e) => {
        if (isInternalBlockDrag(e.dataTransfer)) return;
        e.preventDefault();
        setIsDraggingFiles(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFiles(false);
      }}
      onDrop={(e) => {
        if (isInternalBlockDrag(e.dataTransfer)) return;
        e.preventDefault();
        setIsDraggingFiles(false);
        if (e.dataTransfer.files?.length) {
          handleFiles(e.dataTransfer.files);
        }
      }}
      className={cn(
        "rounded-xs border transition-all bg-transparent shadow-inner",
        isDraggingFiles
          ? "border-wax ring-2 ring-wax/20 bg-wax/[0.02]"
          : hasError
            ? "border-wax bg-wax/5"
            : "border-crease focus-within:border-wax",
        className,
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptFilter}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            handleFiles(e.target.files);
          }
          e.target.value = "";
        }}
      />

      {/* Unified Archival WYSIWYG Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-manila/55 border-b border-crease font-letter">
        {/* Text Formatting + Emoji Controls */}
        <div
          role="toolbar"
          aria-label={t("attachments.toolbarFormattingAria")}
          className="flex items-center gap-0.5 relative"
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat("bold")}
            title={t("attachments.toolbarBold")}
            aria-label={t("attachments.toolbarBold")}
            className="w-8 h-8 rounded-xs text-foreground-muted hover:text-foreground hover:bg-parchment border border-transparent hover:border-crease flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bold size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat("italic")}
            title={t("attachments.toolbarItalic")}
            aria-label={t("attachments.toolbarItalic")}
            className="w-8 h-8 rounded-xs text-foreground-muted hover:text-foreground hover:bg-parchment border border-transparent hover:border-crease flex items-center justify-center transition-colors cursor-pointer"
          >
            <Italic size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat("underline")}
            title={t("attachments.toolbarUnderline")}
            aria-label={t("attachments.toolbarUnderline")}
            className="w-8 h-8 rounded-xs text-foreground-muted hover:text-foreground hover:bg-parchment border border-transparent hover:border-crease flex items-center justify-center transition-colors cursor-pointer"
          >
            <Underline size={14} />
          </button>
          <div className="w-px h-4 bg-crease mx-1" aria-hidden="true" />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat("insertUnorderedList")}
            title={t("attachments.toolbarList")}
            aria-label={t("attachments.toolbarList")}
            className="w-8 h-8 rounded-xs text-foreground-muted hover:text-foreground hover:bg-parchment border border-transparent hover:border-crease flex items-center justify-center transition-colors cursor-pointer"
          >
            <List size={14} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat("formatBlock", "blockquote")}
            title={t("attachments.toolbarQuote")}
            aria-label={t("attachments.toolbarQuote")}
            className="w-8 h-8 rounded-xs text-foreground-muted hover:text-foreground hover:bg-parchment border border-transparent hover:border-crease flex items-center justify-center transition-colors cursor-pointer"
          >
            <Quote size={14} />
          </button>
          <div className="w-px h-4 bg-crease mx-1" aria-hidden="true" />

          {/* Emoji Picker */}
          <div ref={emojiPopoverRef} className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setIsEmojiOpen((prev) => !prev)}
              title={t("attachments.toolbarEmoji")}
              aria-label={t("attachments.toolbarEmoji")}
              aria-expanded={isEmojiOpen}
              className={cn(
                "w-8 h-8 rounded-xs border flex items-center justify-center transition-colors cursor-pointer",
                isEmojiOpen
                  ? "bg-parchment border-wax text-wax"
                  : "text-foreground-muted hover:text-foreground hover:bg-parchment border-transparent hover:border-crease",
              )}
            >
              <Smile size={14} />
            </button>

            {isEmojiOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-40 w-60 paper-sheet rounded-xs border border-crease shadow-md p-2.5 space-y-2 animate-fade-in">
                <div className="flex items-center gap-1 border-b border-crease pb-1.5">
                  {EMOJI_GROUPS.map((group, idx) => (
                    <button
                      key={group.label}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setActiveEmojiGroup(idx)}
                      className={cn(
                        "px-2 py-1 rounded-xs text-sm cursor-pointer border transition-colors",
                        activeEmojiGroup === idx
                          ? "bg-manila border-manila-border"
                          : "bg-transparent border-transparent hover:bg-manila/40",
                      )}
                    >
                      {group.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-6 gap-1">
                  {EMOJI_GROUPS[activeEmojiGroup].emojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleInsertEmoji(emoji)}
                      className="w-8 h-8 rounded-xs hover:bg-manila flex items-center justify-center text-base cursor-pointer bg-transparent border-none transition-transform hover:scale-110"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Inline Media Insert Buttons (Max 5 photos, 1 video, 1 audio) */}
        <div
          role="toolbar"
          aria-label={t("attachments.toolbarMediaAria")}
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            disabled={counts.image >= ATTACHMENT_LIMITS.image.maxCount}
            onClick={() => openPickerFor("image")}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-xs border text-[11px] font-semibold tracking-wider transition-colors",
              counts.image >= ATTACHMENT_LIMITS.image.maxCount
                ? "border-wax/30 bg-wax/10 text-wax/80 cursor-not-allowed"
                : "border-crease bg-parchment hover:border-wax hover:text-wax text-foreground cursor-pointer",
            )}
          >
            <ImageIcon size={13} />
            <span className="hidden sm:inline">
              {t("attachments.photoBadge")}
            </span>
            <span className="text-[10px] opacity-80">
              {counts.image}/{ATTACHMENT_LIMITS.image.maxCount}
            </span>
          </button>

          <button
            type="button"
            disabled={counts.video >= ATTACHMENT_LIMITS.video.maxCount}
            onClick={() => openPickerFor("video")}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-xs border text-[11px] font-semibold tracking-wider transition-colors",
              counts.video >= ATTACHMENT_LIMITS.video.maxCount
                ? "border-wax/30 bg-wax/10 text-wax/80 cursor-not-allowed"
                : "border-crease bg-parchment hover:border-wax hover:text-wax text-foreground cursor-pointer",
            )}
          >
            <Film size={13} />
            <span className="hidden sm:inline">
              {t("attachments.videoBadge")}
            </span>
            <span className="text-[10px] opacity-80">
              {counts.video}/{ATTACHMENT_LIMITS.video.maxCount}
            </span>
          </button>

          <button
            type="button"
            disabled={counts.audio >= ATTACHMENT_LIMITS.audio.maxCount}
            onClick={() => openPickerFor("audio")}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-xs border text-[11px] font-semibold tracking-wider transition-colors",
              counts.audio >= ATTACHMENT_LIMITS.audio.maxCount
                ? "border-wax/30 bg-wax/10 text-wax/80 cursor-not-allowed"
                : "border-crease bg-parchment hover:border-wax hover:text-wax text-foreground cursor-pointer",
            )}
          >
            <Mic size={13} />
            <span className="hidden sm:inline">
              {t("attachments.audioBadge")}
            </span>
            <span className="text-[10px] opacity-80">
              {counts.audio}/{ATTACHMENT_LIMITS.audio.maxCount}
            </span>
          </button>
        </div>
      </div>

      {/* Drag-over File Hint Strip */}
      {isDraggingFiles && (
        <div className="px-4 py-2 bg-wax/10 border-b border-wax/30 text-wax text-xs font-letter font-semibold flex items-center justify-center gap-2">
          <Upload size={14} />
          <span>{t("attachments.dropHereInline")}</span>
        </div>
      )}

      {/* Validation Error Banner inside the editor */}
      {validationError && (
        <div
          role="alert"
          className="px-4 py-2.5 bg-wax/10 border-b border-wax/30 text-xs font-letter text-wax flex items-start justify-between gap-2 animate-fade-in"
        >
          <div className="flex items-start gap-2">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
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

      {/* Notion/Linear/Obsidian-Style Frameless Interleaved Canvas (Zero-Dead-Zone Drop Surface) */}
      <div
        onDragOver={(e) => {
          if (!isInternalBlockDrag(e.dataTransfer)) return;
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = "move";
          setDropSlotIndex(computeDropSlotFromY(e.clientY));
        }}
        onDrop={(e) => {
          if (!isInternalBlockDrag(e.dataTransfer)) return;
          e.preventDefault();
          e.stopPropagation();
          const sourceId = e.dataTransfer.getData(BLOCK_DRAG_MIME);
          const slot = computeDropSlotFromY(e.clientY);
          if (sourceId) reorderBlockToSlot(sourceId, slot);
          setDraggingBlockId(null);
          setDropSlotIndex(null);
        }}
        className={cn(
          "p-4 sm:p-6 flow-root transition-colors",
          draggingBlockId && "bg-manila/15",
          minHeightClass,
        )}
      >
        {renderDropRail(0)}
        {blocks.map((block, index) => {
          const prevBlock = index > 0 ? blocks[index - 1] : null;

          if (block.type === "text") {
            const isFirstText = block.id === firstTextBlockId;
            const isOnlyBlock = blocks.length === 1;
            const wrapsBesidePrevMedia =
              prevBlock?.type === "media" &&
              (prevBlock.layout === "inline-left" ||
                prevBlock.layout === "inline-right");
            return (
              <React.Fragment key={block.id}>
                <div
                  ref={(el) => {
                    if (el) {
                      blockContainerRefs.current.set(block.id, el);
                    } else {
                      blockContainerRefs.current.delete(block.id);
                    }
                  }}
                  className={cn(
                    "mb-3 transition-all",
                    !wrapsBesidePrevMedia && "clear-both",
                  )}
                >
                  <TextBlockSurface
                    html={block.html}
                    inputId={isFirstText ? id : undefined}
                    ariaDescribedBy={isFirstText ? ariaDescribedBy : undefined}
                    hasError={isFirstText ? hasError : false}
                    placeholder={
                      !hasAnyContent && isFirstText ? placeholder : undefined
                    }
                    minHeightClass={
                      isOnlyBlock ? "min-h-[160px]" : "min-h-[32px]"
                    }
                    onFocus={() => setActiveTextBlockId(block.id)}
                    onInputHtml={(nextHtml) =>
                      updateTextBlock(block.id, nextHtml)
                    }
                    onPasteFiles={(files) => handleFiles(files)}
                    registerElement={(el) => {
                      if (el) {
                        textBlockRefs.current.set(block.id, el);
                      } else {
                        textBlockRefs.current.delete(block.id);
                      }
                    }}
                  />
                </div>
                {renderDropRail(index + 1)}
              </React.Fragment>
            );
          }

          const item = itemsById.get(block.attachmentId);
          if (!item) return null;

          const layoutOptions: Array<{
            id: MediaLayout;
            icon: React.ReactNode;
            label: string;
          }> = [
            {
              id: "full",
              icon: <RectangleHorizontal size={12} />,
              label: t("attachments.layoutFull"),
            },
            {
              id: "square",
              icon: <Square size={12} />,
              label: t("attachments.layoutSquare"),
            },
            {
              id: "inline-left",
              icon: <AlignLeft size={12} />,
              label: t("attachments.layoutInlineLeft"),
            },
            {
              id: "inline-right",
              icon: <AlignRight size={12} />,
              label: t("attachments.layoutInlineRight"),
            },
          ];

          return (
            <React.Fragment key={block.id}>
              <figure
                ref={(el) => {
                  if (el) {
                    blockContainerRefs.current.set(block.id, el);
                  } else {
                    blockContainerRefs.current.delete(block.id);
                  }
                }}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(BLOCK_DRAG_MIME, block.id);
                  e.dataTransfer.effectAllowed = "move";
                  setDraggingBlockId(block.id);
                  setDropSlotIndex(index);
                }}
                onDragEnd={() => {
                  setDraggingBlockId(null);
                  setDropSlotIndex(null);
                }}
                className={cn(
                  "group relative my-2 transition-all cursor-grab active:cursor-grabbing",
                  getLayoutWrapperClass(block.layout, item.category),
                  draggingBlockId === block.id &&
                    "opacity-35 scale-[0.98] ring-1 ring-wax/40 rounded-xs",
                )}
              >
              {/* Floating Hover-Only Notion-Style Controls (Drag + Layout + Remove) */}
              <div className="opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity absolute top-2 right-2 z-20 flex items-center gap-0.5 px-1 py-0.5 rounded-xs bg-parchment/95 border border-crease shadow-sm font-letter">
                <span
                  title={t("attachments.dragToReorder")}
                  className="w-6 h-6 flex items-center justify-center text-foreground-muted cursor-grab active:cursor-grabbing"
                >
                  <GripVertical size={12} />
                </span>
                <div className="w-px h-3.5 bg-crease mx-0.5" />
                {layoutOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMediaLayout(block.id, opt.id)}
                    title={opt.label}
                    aria-label={opt.label}
                    aria-pressed={block.layout === opt.id}
                    className={cn(
                      "w-6 h-6 rounded-xs flex items-center justify-center cursor-pointer border-none transition-colors",
                      block.layout === opt.id
                        ? "bg-wax text-on-wax"
                        : "bg-transparent text-foreground-muted hover:text-foreground hover:bg-manila/70",
                    )}
                  >
                    {opt.icon}
                  </button>
                ))}
                <div className="w-px h-3.5 bg-crease mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label={t("attachments.removeAria", {
                    name: item.filename,
                  })}
                  className="w-6 h-6 rounded-xs bg-transparent hover:bg-wax/10 hover:text-wax text-foreground-muted flex items-center justify-center cursor-pointer border-none"
                >
                  <X size={12} />
                </button>
              </div>

              {/* Frameless Media Surface */}
              {item.category === "image" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.url}
                  alt={item.filename}
                  draggable={false}
                  className={cn(
                    "w-full rounded-xs shadow-xs block",
                    block.layout === "square"
                      ? "aspect-square object-cover"
                      : "max-h-[420px] object-cover",
                    item.status === "error" && "ring-2 ring-wax/60",
                  )}
                />
              )}

              {item.category === "video" && (
                <video
                  src={item.url}
                  controls={item.status === "ready"}
                  muted={item.status !== "ready"}
                  playsInline
                  preload="metadata"
                  className={cn(
                    "w-full rounded-xs shadow-xs bg-foreground/95 block",
                    block.layout === "square"
                      ? "aspect-square object-cover"
                      : "aspect-video object-contain",
                    item.status === "error" && "ring-2 ring-wax/60",
                  )}
                />
              )}

              {item.category === "audio" && (
                <div
                  className={cn(
                    "rounded-full bg-manila/65 px-3 py-2 flex items-center gap-2.5",
                    item.status === "error" && "ring-1 ring-wax/60",
                  )}
                >
                  <Mic size={14} className="text-wax shrink-0" />
                  {item.status === "ready" ? (
                    <audio
                      src={item.url}
                      controls
                      preload="metadata"
                      className="w-full h-8"
                    />
                  ) : (
                    <span className="text-xs font-letter text-foreground-muted truncate">
                      {item.filename}
                    </span>
                  )}
                </div>
              )}

              {/* Minimal Uploading Overlay (only while uploading) */}
              {item.status === "uploading" && (
                <div className="mt-1.5 space-y-1 font-letter">
                  <div className="w-full h-1 bg-manila rounded-full overflow-hidden">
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

              {/* Minimal Error Strip (only on error) */}
              {item.status === "error" && (
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-letter text-wax">
                  <span className="truncate">
                    {item.errorMessage || t("attachments.errors.uploadFailed")}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRetry(item.id)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-wax text-on-wax text-[10px] font-semibold uppercase tracking-wider cursor-pointer border-none shrink-0"
                  >
                    <RefreshCw size={10} />
                    <span>{t("attachments.retry")}</span>
                  </button>
                </div>
              )}
              </figure>
              {renderDropRail(index + 1)}
            </React.Fragment>
          );
        })}
      </div>

      {/* Subtle Bottom Editor Footer */}
      <div className="px-3.5 py-2 bg-manila/35 border-t border-crease/70 flex flex-wrap items-center justify-between gap-2 text-[10px] font-letter text-foreground-muted">
        <span>{t("attachments.inlineFooterHint")}</span>
        {showMockupHelpers && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleLoadDemoMedia}
              className="text-ink hover:text-wax font-semibold underline underline-offset-2 cursor-pointer bg-transparent border-none p-0"
            >
              {t("attachments.loadDemoMedia")}
            </button>
            <label className="inline-flex items-center gap-1 cursor-pointer">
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
      </div>
    </div>
  );
}
