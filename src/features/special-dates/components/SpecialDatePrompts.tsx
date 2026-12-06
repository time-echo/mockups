"use client";

import React from "react";
import {
  AlignLeft,
  Type,
  CircleDot,
  CheckSquare,
  SlidersHorizontal,
} from "lucide-react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { SpecialDatePrompt, SpecialDatePromptType } from "@/types/timeecho";

export interface SpecialDatePromptsProps {
  prompts: SpecialDatePrompt[];
}

function PromptTypeIcon({ type }: { type: SpecialDatePromptType }) {
  switch (type) {
    case "text":
      return <Type size={11} className="shrink-0" />;
    case "radio":
      return <CircleDot size={11} className="shrink-0" />;
    case "checkbox":
      return <CheckSquare size={11} className="shrink-0" />;
    case "scale":
      return <SlidersHorizontal size={11} className="shrink-0" />;
    case "textarea":
    default:
      return <AlignLeft size={11} className="shrink-0" />;
  }
}

export function SpecialDatePrompts({ prompts }: SpecialDatePromptsProps) {
  const { t } = useTimeEcho();

  return (
    <div className="space-y-3">
      <div className="text-[11px] font-letter uppercase tracking-wider font-semibold text-foreground-muted">
        {t("specialDates.includedQuestions", { count: prompts.length })}
      </div>

      <ol
        aria-label={t("specialDates.modalTitle")}
        className="grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        {prompts.map((prompt, index) => (
          <li
            key={prompt.slug}
            className="flex items-start gap-3 p-3.5 rounded-xs border border-crease bg-parchment min-h-[44px]"
          >
            <span className="mt-0.5 text-[11px] font-letter font-semibold text-wax shrink-0 tabular-nums">
              {String(index + 1).padStart(2, "0")}.
            </span>

            <div className="space-y-1.5 min-w-0 flex-1">
              <p className="font-letter text-xs sm:text-sm text-foreground leading-relaxed">
                {prompt.question}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-letter uppercase tracking-wider text-ink bg-manila/80 border border-manila-border rounded-xs px-1.5 py-0.5">
                  <PromptTypeIcon type={prompt.questionType} />
                  <span>{t(`specialDates.types.${prompt.questionType}`)}</span>
                </span>
                {prompt.options.length > 0 && (
                  <span className="text-[10px] font-letter text-foreground-muted truncate">
                    {prompt.options.map((o) => o.label).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
