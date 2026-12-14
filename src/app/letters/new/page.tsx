"use client";

import React, { useState, useMemo } from "react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { LetterComposerForm } from "@/features/capsules";
import {
  SpecialDateSelector,
  getSpecialDateBySlug,
} from "@/features/special-dates";

export interface NewLetterPageProps {
  initialSpecialDateSlug?: string | null;
}

export default function NewLetterPage({
  initialSpecialDateSlug = null,
}: NewLetterPageProps = {}) {
  const { locale } = useTimeEcho();
  const [selectedSpecialDateSlug, setSelectedSpecialDateSlug] = useState<
    string | null
  >(initialSpecialDateSlug);

  const selectedSpecialDate = useMemo(
    () =>
      selectedSpecialDateSlug
        ? getSpecialDateBySlug(selectedSpecialDateSlug, locale)
        : null,
    [selectedSpecialDateSlug, locale],
  );

  return (
    <div className="max-w-7xl mx-auto py-4 space-y-6 font-ui animate-fade-in text-foreground">
      <SpecialDateSelector
        selectedSlug={selectedSpecialDateSlug}
        onChange={setSelectedSpecialDateSlug}
      />

      <LetterComposerForm
        key={selectedSpecialDate?.slug ?? "standard"}
        isAuthenticated
        specialDate={selectedSpecialDate}
      />
    </div>
  );
}
