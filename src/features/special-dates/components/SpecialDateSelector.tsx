"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check, PenTool, X } from "lucide-react";
import { cn, formatLocaleDate } from "@/lib/utils";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { SpecialDateItem } from "@/types/timeecho";
import { getUpcomingSpecialDates } from "../data/specialDatesData";
import {
  SpecialDateIllustration,
  getIllustrationBackdropClass,
} from "./SpecialDateIllustration";

const FEATURED_SLUGS = [
  "new-years-day",
  "valentines-day",
  "mothers-day",
  "anniversary",
  "christmas",
];

export interface SpecialDateSelectorProps {
  selectedSlug: string | null;
  onChange: (slug: string | null) => void;
  className?: string;
}

export function SpecialDateSelector({
  selectedSlug,
  onChange,
  className,
}: SpecialDateSelectorProps) {
  const { locale, t } = useTimeEcho();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const options = useMemo(() => {
    const all = getUpcomingSpecialDates(locale, { limit: 12 });
    const bySlug = new Map(all.map((item) => [item.slug, item]));
    const featured = FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (item): item is SpecialDateItem => Boolean(item),
    );
    const remaining = all.filter((item) => !FEATURED_SLUGS.includes(item.slug));
    return [...featured, ...remaining];
  }, [locale]);

  const selectedItem = useMemo(
    () => options.find((item) => item.slug === selectedSlug) ?? null,
    [options, selectedSlug],
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const formatDate = (item: SpecialDateItem) =>
    item.occurrenceDate
      ? formatLocaleDate(`${item.occurrenceDate}T12:00:00`, locale, {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : t("specialDates.anyDate");

  const handleSelect = (slug: string | null) => {
    onChange(slug);
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "paper-sheet rounded-xs border border-crease px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 shadow-2xs",
        className,
      )}
    >
      <div className="space-y-0.5 min-w-0">
        <span className="text-[10px] font-letter font-semibold uppercase tracking-widest text-foreground-muted block">
          {t("specialDates.selectorLabel")}
        </span>
        <p className="text-xs font-letter text-foreground-muted leading-snug">
          {t("specialDates.selectorHint")}
        </p>
      </div>

      <div className="relative flex items-center gap-2 shrink-0 sm:w-80">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={cn(
            "w-full min-h-[44px] rounded-xs border px-3 py-2 bg-parchment/80 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer font-letter",
            isOpen
              ? "border-wax ring-1 ring-wax/30"
              : selectedItem
                ? "border-wax/60 hover:border-wax"
                : "border-crease hover:border-wax/50",
          )}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {selectedItem ? (
              <>
                <span
                  className={cn(
                    "w-7 h-7 rounded-xs border flex items-center justify-center shrink-0",
                    getIllustrationBackdropClass(selectedItem.slug),
                  )}
                >
                  <SpecialDateIllustration
                    iconSvg={selectedItem.iconSvg}
                    className="w-5 h-5"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-foreground truncate">
                    {selectedItem.title}
                  </span>
                  <span className="block text-[10px] text-foreground-muted truncate">
                    {formatDate(selectedItem)}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="w-7 h-7 rounded-xs border border-crease bg-manila/60 flex items-center justify-center shrink-0 text-foreground-muted">
                  <PenTool size={13} />
                </span>
                <span className="text-xs font-semibold text-foreground truncate">
                  {t("specialDates.standardOption")}
                </span>
              </>
            )}
          </span>

          <ChevronDown
            size={15}
            className={cn(
              "text-foreground-muted shrink-0 transition-transform duration-150",
              isOpen && "rotate-180 text-wax",
            )}
          />
        </button>

        {selectedItem && (
          <button
            type="button"
            onClick={() => handleSelect(null)}
            aria-label={t("specialDates.clearSelection")}
            title={t("specialDates.clearSelection")}
            className="min-h-[44px] min-w-[44px] rounded-xs border border-crease hover:border-wax/60 hover:bg-manila/50 text-foreground-muted hover:text-wax flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={15} />
          </button>
        )}

        {isOpen && (
          <div
            role="listbox"
            aria-label={t("specialDates.selectorLabel")}
            className="absolute right-0 top-full mt-1.5 z-50 w-full sm:w-96 paper-sheet rounded-xs border border-crease bg-parchment shadow-xl py-1.5 font-letter animate-fade-in max-h-[380px] overflow-y-auto"
          >
            <button
              type="button"
              role="option"
              aria-selected={!selectedItem}
              onClick={() => handleSelect(null)}
              className={cn(
                "w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer",
                !selectedItem
                  ? "bg-manila/70 text-foreground"
                  : "hover:bg-manila/40 text-foreground",
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-xs border border-crease bg-manila/60 flex items-center justify-center shrink-0 text-foreground-muted">
                  <PenTool size={14} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-foreground truncate">
                    {t("specialDates.standardOption")}
                  </span>
                  <span className="block text-[11px] text-foreground-muted truncate">
                    {t("specialDates.standardOptionDesc")}
                  </span>
                </span>
              </span>
              {!selectedItem && (
                <Check size={14} className="text-wax shrink-0" />
              )}
            </button>

            <div className="my-1.5 border-t border-dashed border-crease px-3.5 pt-2 pb-1">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-foreground-muted">
                {t("specialDates.specialDatesGroupLabel")}
              </span>
            </div>

            {options.map((item) => {
              const isSelected = item.slug === selectedSlug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(item.slug)}
                  className={cn(
                    "w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer",
                    isSelected
                      ? "bg-wax/10 text-foreground"
                      : "hover:bg-manila/40 text-foreground",
                  )}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "w-8 h-8 rounded-xs border flex items-center justify-center shrink-0",
                        getIllustrationBackdropClass(item.slug),
                      )}
                    >
                      <SpecialDateIllustration
                        iconSvg={item.iconSvg}
                        className="w-6 h-6"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-foreground truncate">
                        {item.title}
                      </span>
                      <span className="block text-[11px] text-foreground-muted truncate">
                        {formatDate(item)} ·{" "}
                        {t("specialDates.questionsCount", {
                          count: item.questionsCount,
                        })}
                      </span>
                    </span>
                  </span>
                  {isSelected && (
                    <Check size={14} className="text-wax shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
