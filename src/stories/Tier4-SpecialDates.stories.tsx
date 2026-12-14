import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React, { useState } from "react";
import {
  SpecialDatesSection,
  SpecialDateSelector,
} from "@/features/special-dates";
import SpecialDateLandingPage from "@/app/special-dates/[slug]/page";

const slugParamsCache = new Map<string, Promise<{ slug: string }>>();
function getSlugParams(slug: string): Promise<{ slug: string }> {
  let promise = slugParamsCache.get(slug);
  if (!promise) {
    promise = Promise.resolve({ slug });
    slugParamsCache.set(slug, promise);
  }
  return promise;
}

function InteractiveSpecialDatesSection() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  if (selectedSlug) {
    return (
      <div className="py-8">
        <SpecialDateLandingPage
          key={selectedSlug}
          params={getSlugParams(selectedSlug)}
          onBackToHome={() => setSelectedSlug(null)}
          onSelectSpecialDate={(item) => setSelectedSlug(item.slug)}
        />
      </div>
    );
  }

  return (
    <div className="py-8">
      <SpecialDatesSection
        onSelectSpecialDate={(item) => setSelectedSlug(item.slug)}
      />
    </div>
  );
}

const meta: Meta = {
  title: "Tier 4 - Capsules/Special Dates",
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj;

function InteractiveSpecialDateSelector() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  return (
    <div className="max-w-5xl mx-auto py-8">
      <SpecialDateSelector
        selectedSlug={selectedSlug}
        onChange={setSelectedSlug}
      />
    </div>
  );
}

export const DefaultSection: Story = {
  name: "Special Dates Section",
  render: () => <InteractiveSpecialDatesSection />,
};

export const ComposerSelector: Story = {
  name: "Special Date Selector",
  render: () => <InteractiveSpecialDateSelector />,
};
