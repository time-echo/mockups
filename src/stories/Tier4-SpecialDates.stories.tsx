import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { SpecialDatesSection } from "@/features/special-dates";

const meta: Meta = {
  title: "Tier 4 - Capsules/Special Dates",
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj;

export const DefaultSection: Story = {
  name: "Special Dates Section",
  render: () => (
    <div className="py-8">
      <SpecialDatesSection />
    </div>
  ),
};
