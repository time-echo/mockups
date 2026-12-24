"use client";

import React, { useMemo } from "react";
import { TimeEchoProvider } from "@/lib/context/TimeEchoContext";
import { MockCapsuleRepository } from "@/support/mockCapsuleRepository";
import { SupportedLanguage } from "@/types/timeecho";

export interface MockTimeEchoProviderProps {
  children: React.ReactNode;
  defaultLocale?: SupportedLanguage;
}

export function MockTimeEchoProvider({
  children,
  defaultLocale = "es",
}: MockTimeEchoProviderProps) {
  const repository = useMemo(() => new MockCapsuleRepository(), []);

  return (
    <TimeEchoProvider repository={repository} defaultLocale={defaultLocale}>
      {children}
    </TimeEchoProvider>
  );
}
