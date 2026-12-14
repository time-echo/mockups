import {
  LetterQuestionAnswerInput,
  QuestionAnswerPayload,
  SpecialDateQuestion,
} from "@/types/timeecho";

export type QuestionAnswerDraftValue = string | string[] | number | undefined;
export type QuestionAnswerDraftMap = Record<string, QuestionAnswerDraftValue>;

export function getInitialDraftForQuestions(
  questions: SpecialDateQuestion[],
  existing: QuestionAnswerDraftMap = {},
): QuestionAnswerDraftMap {
  const next: QuestionAnswerDraftMap = { ...existing };
  for (const question of questions) {
    if (next[question.slug] !== undefined) continue;
    if (question.questionType === "checkbox") {
      next[question.slug] = [];
    } else if (question.questionType === "scale") {
      next[question.slug] = undefined;
    } else {
      next[question.slug] = "";
    }
  }
  return next;
}

export function buildStructuredQuestionAnswers(
  questions: SpecialDateQuestion[],
  drafts: QuestionAnswerDraftMap,
): LetterQuestionAnswerInput[] {
  const result: LetterQuestionAnswerInput[] = [];

  questions.forEach((question, idx) => {
    const raw = drafts[question.slug];
    if (raw === undefined || raw === null) return;

    let payload: QuestionAnswerPayload | null = null;

    switch (question.questionType) {
      case "text":
      case "textarea": {
        const text = typeof raw === "string" ? raw.trim() : "";
        if (text.length > 0) {
          payload = { text };
        }
        break;
      }
      case "radio": {
        const val = typeof raw === "string" ? raw : "";
        const opt = question.options.find((o) => o.value === val);
        if (opt) {
          payload = { value: opt.value, label: opt.label };
        }
        break;
      }
      case "checkbox": {
        const vals = Array.isArray(raw) ? raw : [];
        const matched = question.options.filter((o) => vals.includes(o.value));
        if (matched.length > 0) {
          payload = {
            values: matched.map((o) => o.value),
            labels: matched.map((o) => o.label),
          };
        }
        break;
      }
      case "scale": {
        const num = typeof raw === "number" ? raw : Number(raw);
        const min = question.config.min ?? 1;
        const max = question.config.max ?? 5;
        if (!Number.isNaN(num) && num >= min && num <= max) {
          payload = {
            value: num,
            min,
            max,
            minLabel: question.config.minLabel,
            maxLabel: question.config.maxLabel,
          };
        }
        break;
      }
    }

    if (payload) {
      result.push({
        questionSlug: question.slug,
        question: question.question,
        questionType: question.questionType,
        answer: payload,
        position: idx + 1,
      });
    }
  });

  return result;
}
