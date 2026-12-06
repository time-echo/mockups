import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import HomePage from "@/app/page";
import SpecialDateLandingPage from "@/app/special-dates/[slug]/page";
import NewLetterPage from "@/app/letters/new/page";
import LetterDetailPage from "@/app/letters/[id]/page";
import DashboardPage from "@/app/dashboard/page";
import AnalyticsPage from "@/app/analytics/page";
import SettingsPage from "@/app/settings/page";
import LoginPage from "@/app/login/page";
import ForgotPasswordPage from "@/app/forgot-password/page";
import ResetPasswordPage from "@/app/reset-password/[token]/page";

const meta: Meta = {
  title: "Tier 5 - Pages/Figma Frames",
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj;

export const Landing_V2: Story = {
  name: "Landing-V2",
  render: () => (
    <AppShell>
      <HomePage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/",
      },
    },
  },
};

const newYearsDayParams = Promise.resolve({ slug: "new-years-day" });
const mothersDayParams = Promise.resolve({ slug: "mothers-day" });
const christmasParams = Promise.resolve({ slug: "christmas" });
const valentinesDayParams = Promise.resolve({ slug: "valentines-day" });

export const SpecialDate_NewYearsDay: Story = {
  name: "SpecialDate-NewYearsDay",
  render: () => (
    <AppShell>
      <SpecialDateLandingPage params={newYearsDayParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/new-years-day",
      },
    },
  },
};

export const SpecialDate_MothersDay: Story = {
  name: "SpecialDate-MothersDay",
  render: () => (
    <AppShell>
      <SpecialDateLandingPage params={mothersDayParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/mothers-day",
      },
    },
  },
};

export const SpecialDate_Christmas: Story = {
  name: "SpecialDate-Christmas",
  render: () => (
    <AppShell>
      <SpecialDateLandingPage params={christmasParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/christmas",
      },
    },
  },
};

export const SpecialDate_ValentinesDay: Story = {
  name: "SpecialDate-ValentinesDay",
  render: () => (
    <AppShell>
      <SpecialDateLandingPage params={valentinesDayParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/valentines-day",
      },
    },
  },
};

export const Composer_Full: Story = {
  name: "Composer-Full",
  render: () => (
    <AppShell>
      <NewLetterPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/new",
      },
    },
  },
};

const sealedLetterParams = Promise.resolve({ id: "capsule-unlocked-2024" });
const openedLetterParams = Promise.resolve({ id: "capsule-revealed-2023" });

export const Letter_Sealed: Story = {
  name: "Letter-Sealed",
  render: () => (
    <AppShell>
      <LetterDetailPage params={sealedLetterParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-unlocked-2024",
      },
    },
  },
};

export const Letter_Opened: Story = {
  name: "Letter-Opened",
  render: () => (
    <AppShell>
      <LetterDetailPage params={openedLetterParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-revealed-2023",
      },
    },
  },
};

export const Vault_Grid: Story = {
  name: "Vault-Grid",
  render: () => (
    <AppShell>
      <DashboardPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/dashboard",
      },
    },
  },
};

export const Analytics_Summary: Story = {
  name: "Analytics-Summary",
  render: () => (
    <AppShell>
      <AnalyticsPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/analytics",
      },
    },
  },
};

export const Settings_Sections: Story = {
  name: "Settings-Sections",
  render: () => (
    <AppShell>
      <SettingsPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/settings",
      },
    },
  },
};

export const Settings_First_Time_Password: Story = {
  name: "Settings-First-Time-Password",
  render: () => (
    <AppShell>
      <SettingsPage initialHasPassword={false} initialGoogleLinked={true} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/settings",
      },
    },
  },
};

export const Login_Auth: Story = {
  name: "Login-Auth",
  render: () => (
    <AppShell>
      <LoginPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/login",
      },
    },
  },
};

export const Forgot_Password: Story = {
  name: "Forgot-Password",
  render: () => (
    <AppShell>
      <ForgotPasswordPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/forgot-password",
      },
    },
  },
};

export const Reset_Password: Story = {
  name: "Reset-Password",
  render: () => (
    <AppShell>
      <ResetPasswordPage />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/reset-password/demo-reset-token",
      },
    },
  },
};
