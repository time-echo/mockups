export { LinedPaperCanvas } from "./components/LinedPaperCanvas";
export type { LinedPaperCanvasProps } from "./components/LinedPaperCanvas";

export { EmotionalSliders } from "./components/EmotionalSliders";
export type { EmotionalSlidersProps } from "./components/EmotionalSliders";

export { PredictionFields } from "./components/PredictionFields";
export type {
  PredictionFieldsProps,
  PredictionItemInput,
} from "./components/PredictionFields";

export { CountdownClock } from "./components/CountdownClock";
export type { CountdownClockProps } from "./components/CountdownClock";

export { CapsuleCard } from "./components/CapsuleCard";
export type { CapsuleCardProps } from "./components/CapsuleCard";

export { LetterComposerForm } from "./components/LetterComposerForm";
export type { LetterComposerFormProps } from "./components/LetterComposerForm";

export { InspirationPromptLabel } from "./components/InspirationPromptLabel";
export type { InspirationPromptLabelProps } from "./components/InspirationPromptLabel";

export { NoteFromTodayCard } from "./components/NoteFromTodayCard";
export type { NoteFromTodayCardProps } from "./components/NoteFromTodayCard";

export { AttachmentUploader } from "./components/AttachmentUploader";
export type { AttachmentUploaderProps } from "./components/AttachmentUploader";

export {
  LetterWysiwygEditor,
  stripHtmlToPlainText,
} from "./components/LetterWysiwygEditor";
export type { LetterWysiwygEditorProps } from "./components/LetterWysiwygEditor";

export {
  LetterAttachmentsViewer,
  LetterRichContent,
  SealedAttachmentsBadge,
  getUnreferencedAttachments,
} from "./components/LetterAttachmentsViewer";
export type { LetterAttachmentsViewerProps } from "./components/LetterAttachmentsViewer";

export {
  INSPIRATIONS,
  getInspirationBySlug,
  getRandomInspiration,
  getLocalizedInspirationText,
} from "./data/inspirationPrompts";
export type { InspirationItem } from "./data/inspirationPrompts";

export { useCapsules } from "./hooks/useCapsules";
export type { CapsuleFilterStatus } from "./hooks/useCapsules";

export { useLetterComposer } from "./hooks/useLetterComposer";
export type {
  HorizonPreset,
  LetterComposerState,
} from "./hooks/useLetterComposer";
