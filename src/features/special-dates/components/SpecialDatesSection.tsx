"use client";

import React, { useMemo } from "react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { SpecialDateItem } from "@/types/timeecho";
import { getUpcomingSpecialDates } from "../data/specialDatesData";
import { SpecialDateCard } from "./SpecialDateCard";

const FEATURED_SLUGS = [
  "new-years-day",
  "valentines-day",
  "mothers-day",
  "anniversary",
  "christmas",
];

export interface SpecialDatesSectionProps {
  onSelectSpecialDate?: (specialDate: SpecialDateItem) => void;
}

export function SpecialDatesSection({
  onSelectSpecialDate,
}: SpecialDatesSectionProps = {}) {
  const { locale, t } = useTimeEcho();

  const featuredDates = useMemo(() => {
    const all = getUpcomingSpecialDates(locale, { limit: 12 });
    const bySlug = new Map(all.map((item) => [item.slug, item]));
    return FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (item): item is SpecialDateItem => Boolean(item),
    );
  }, [locale]);

  if (featuredDates.length === 0) return null;

  return (
    <section
      id="special-dates"
      className="space-y-8 max-w-6xl mx-auto scroll-mt-24"
    >
      {/* 1. Section Header */}
      <div className="text-center space-y-2.5 max-w-xl mx-auto">
        <span className="postmark-stamp text-[10px] py-0.5 px-2.5 inline-block">
          {t("specialDates.sectionBadge")}
        </span>
        <h2 className="font-serif-editorial text-3xl sm:text-4xl text-foreground font-semibold">
          {t("specialDates.sectionTitle")}
        </h2>
        <p className="text-xs sm:text-sm font-letter text-foreground-muted leading-relaxed">
          {t("specialDates.sectionSubtitle")}
        </p>
      </div>

      {/* 2. Upcoming Dates Cards Row */}
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0">
        {featuredDates.map((item) => (
          <SpecialDateCard
            key={item.slug}
            specialDate={item}
            onSelect={onSelectSpecialDate}
          />
        ))}
      </div>
    </section>
  );
}
