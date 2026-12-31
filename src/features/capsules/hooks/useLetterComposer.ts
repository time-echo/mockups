"use client";

import { useState, useCallback, useMemo } from "react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import {
  CreateLetterInput,
  Letter,
  LetterAttachment,
  PredictionCategory,
  RecipientMode,
  SupportedLanguage,
} from "@/types/timeecho";
import { stripHtmlToPlainText } from "../components/LetterWysiwygEditor";

export type HorizonPreset = "6m" | "1y" | "3y" | "5y" | "custom";

export interface LetterComposerState {
  title: string;
  content: string;
  email: string;
  recipientMode: RecipientMode;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  scheduledAt: string;
  horizonPreset: HorizonPreset;
  language: SupportedLanguage;
  timezone: string;
  emotionalSnapshot: {
    happinessLevel: number | null;
    anxietyLevel: number | null;
    motivationLevel: number | null;
  };
  predictions: Array<{
    category: PredictionCategory;
    prediction: string;
  }>;
  stampId?: string | null;
  attachments: LetterAttachment[];
}

function getMinCustomDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getPresetDate(preset: HorizonPreset): string {
  const date = new Date();
  switch (preset) {
    case "6m":
      date.setMonth(date.getMonth() + 6);
      break;
    case "1y":
      date.setFullYear(date.getFullYear() + 1);
      break;
    case "3y":
      date.setFullYear(date.getFullYear() + 3);
      break;
    case "5y":
      date.setFullYear(date.getFullYear() + 5);
      break;
    case "custom":
      return getMinCustomDate();
    default:
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  return date.toISOString().split("T")[0];
}

const DEFAULT_STATE: LetterComposerState = {
  title: "",
  content: "",
  email: "",
  recipientMode: "self",
  recipientName: "",
  recipientEmail: "",
  senderName: "",
  scheduledAt: getPresetDate("1y"),
  horizonPreset: "1y",
  language: "es",
  timezone: "UTC",
  stampId: null,
  attachments: [],
  emotionalSnapshot: {
    happinessLevel: null,
    anxietyLevel: null,
    motivationLevel: null,
  },
  predictions: [
    { category: "city", prediction: "" },
    { category: "career", prediction: "" },
  ],
};

export function useLetterComposer(
  initialValues?: Partial<LetterComposerState>,
  options?: { isAuthenticated?: boolean },
) {
  const { createCapsule, locale, t } = useTimeEcho();

  const [form, setForm] = useState<LetterComposerState>(() => {
    const initialPreset = initialValues?.horizonPreset ?? DEFAULT_STATE.horizonPreset;
    return {
      ...DEFAULT_STATE,
      scheduledAt: initialValues?.scheduledAt ?? getPresetDate(initialPreset),
      language: locale,
      timezone:
        typeof Intl !== "undefined"
          ? Intl.DateTimeFormat().resolvedOptions().timeZone
          : "UTC",
      ...initialValues,
    };
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSealing, setIsSealing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLetter, setCreatedLetter] = useState<Letter | null>(null);

  const setField = useCallback(
    <K extends keyof LetterComposerState>(
      key: K,
      value: LetterComposerState[K],
    ) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const setHorizonPreset = useCallback((preset: HorizonPreset) => {
    setForm((prev) => ({
      ...prev,
      horizonPreset: preset,
      scheduledAt:
        preset !== "custom"
          ? getPresetDate(preset)
          : prev.horizonPreset === "custom" && prev.scheduledAt >= getMinCustomDate()
            ? prev.scheduledAt
            : getMinCustomDate(),
    }));
  }, []);

  const setEmotionalLevel = useCallback(
    (
      field: "happinessLevel" | "anxietyLevel" | "motivationLevel",
      val: number,
    ) => {
      setForm((prev) => ({
        ...prev,
        emotionalSnapshot: {
          ...prev.emotionalSnapshot,
          [field]: val,
        },
      }));
    },
    [],
  );

  const setPredictions = useCallback(
    (
      predictions: Array<{ category: PredictionCategory; prediction: string }>,
    ) => {
      setForm((prev) => ({ ...prev, predictions }));
    },
    [],
  );

  const validationErrors = useMemo(() => {
    const errs: Record<string, string> = {};

    if (!form.title.trim()) {
      errs.title = t("composer.errors.titleRequired");
    } else if (form.title.trim().length < 3) {
      errs.title = t("composer.errors.titleLength");
    }

    const plainContent = stripHtmlToPlainText(form.content);
    if (!plainContent) {
      errs.content = t("composer.errors.contentRequired");
    } else if (plainContent.length < 10) {
      errs.content = t("composer.errors.contentLength");
    }

    const effectiveEmail = form.email.trim();
    if (!options?.isAuthenticated && !effectiveEmail) {
      errs.email = t("composer.errors.emailRequired");
    } else if (effectiveEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail)) {
      errs.email = t("composer.errors.emailInvalid");
    }

    if (form.recipientMode === "other") {
      const rName = form.recipientName.trim();
      const sName = form.senderName.trim();
      const rEmail = form.recipientEmail.trim().toLowerCase();

      if (rName && rName.length > 50) {
        errs.recipientName = t("recipient.composer.errors.recipientNameLength");
      }

      if (sName && sName.length > 50) {
        errs.senderName = t("recipient.composer.errors.senderNameLength");
      }

      if (!rEmail) {
        errs.recipientEmail = t(
          "recipient.composer.errors.recipientEmailRequired",
        );
      } else if (rEmail.length > 254) {
        errs.recipientEmail = t(
          "recipient.composer.errors.recipientEmailLength",
        );
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rEmail)) {
        errs.recipientEmail = t(
          "recipient.composer.errors.recipientEmailInvalid",
        );
      } else if (
        effectiveEmail &&
        rEmail === effectiveEmail.toLowerCase()
      ) {
        errs.recipientEmail = t(
          "recipient.composer.errors.recipientEmailSameAsSelf",
        );
      }
    }

    const scheduledTime = new Date(form.scheduledAt).getTime();
    const minCustom = new Date();
    minCustom.setDate(minCustom.getDate() + 3);
    const minCustomISO = `${minCustom.getFullYear()}-${String(minCustom.getMonth() + 1).padStart(2, "0")}-${String(minCustom.getDate()).padStart(2, "0")}`;
    if (!form.scheduledAt || isNaN(scheduledTime)) {
      errs.scheduledAt = t("composer.errors.dateRequired");
    } else if (form.scheduledAt < minCustomISO) {
      errs.scheduledAt = t("composer.errors.dateFuture");
    }

    return errs;
  }, [
    form.title,
    form.content,
    form.email,
    form.recipientMode,
    form.recipientName,
    form.recipientEmail,
    form.senderName,
    form.scheduledAt,
    options?.isAuthenticated,
    t,
  ]);

  const isValid = Object.keys(validationErrors).length === 0;

  const submitLetter = useCallback(
    async (overrides?: Partial<CreateLetterInput>): Promise<Letter> => {
      if (!isValid) {
        const firstErr = Object.values(validationErrors)[0];
        setError(firstErr);
        throw new Error(firstErr);
      }

      const scheduledTime = new Date(form.scheduledAt).getTime();
      const minCustom = new Date();
      minCustom.setDate(minCustom.getDate() + 3);
      const minCustomISO = `${minCustom.getFullYear()}-${String(minCustom.getMonth() + 1).padStart(2, "0")}-${String(minCustom.getDate()).padStart(2, "0")}`;
      if (form.scheduledAt < minCustomISO || scheduledTime <= Date.now()) {
        const dateErr = t("composer.errors.dateFuture");
        setError(dateErr);
        throw new Error(dateErr);
      }

      setIsSubmitting(true);
      setIsSealing(true);
      setError(null);

      try {
        const isRecipientMode = form.recipientMode === "other";

        const validPredictions = isRecipientMode
          ? []
          : form.predictions.filter((p) => p.prediction.trim() !== "");

        const hasEmotionalSnapshot =
          !isRecipientMode &&
          (form.emotionalSnapshot.happinessLevel !== null ||
            form.emotionalSnapshot.anxietyLevel !== null ||
            form.emotionalSnapshot.motivationLevel !== null);

        const payload: CreateLetterInput = {
          title: form.title.trim(),
          content: form.content.trim(),
          email: form.email.trim(),
          scheduledAt: new Date(form.scheduledAt).toISOString(),
          language: form.language,
          timezone: form.timezone,
          stampId: form.stampId,
          ...(isRecipientMode
            ? {
                recipientEmail: form.recipientEmail.trim().toLowerCase(),
                recipientName: form.recipientName.trim(),
                senderName: form.senderName.trim(),
              }
            : {}),
          ...(hasEmotionalSnapshot
            ? {
                emotionalSnapshot: {
                  happinessLevel: form.emotionalSnapshot.happinessLevel ?? 1,
                  anxietyLevel: form.emotionalSnapshot.anxietyLevel ?? 1,
                  motivationLevel: form.emotionalSnapshot.motivationLevel ?? 1,
                },
              }
            : {}),
          predictions: validPredictions,
          attachments: form.attachments,
          ...overrides,
        };

        const result = await createCapsule(payload);
        setCreatedLetter(result);
        return result;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : t("composer.errors.sealError");
        setError(msg);
        throw err;
      } finally {
        setIsSubmitting(false);
        setIsSealing(false);
      }
    },
    [isValid, validationErrors, form, createCapsule, t],
  );

  const resetComposer = useCallback(() => {
    setForm(DEFAULT_STATE);
    setError(null);
    setCreatedLetter(null);
  }, []);

  return {
    form,
    setField,
    setHorizonPreset,
    setEmotionalLevel,
    setPredictions,
    validationErrors,
    isValid,
    isSubmitting,
    isSealing,
    error,
    createdLetter,
    submitLetter,
    resetComposer,
  };
}
