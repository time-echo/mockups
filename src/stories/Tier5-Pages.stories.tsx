import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React, { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import HomePage from "@/app/page";
import SpecialDateLandingPage from "@/app/special-dates/[slug]/page";
import NewLetterPage from "@/app/letters/new/page";
import LetterSuccessPage from "@/app/letters/success/page";
import LetterDetailPage from "@/app/letters/[id]/page";
import SharedLetterPage from "@/app/letters/shared/[token]/page";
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

const slugParamsCache = new Map<string, Promise<{ slug: string }>>();
function getSlugParams(slug: string): Promise<{ slug: string }> {
  let promise = slugParamsCache.get(slug);
  if (!promise) {
    promise = Promise.resolve({ slug });
    slugParamsCache.set(slug, promise);
  }
  return promise;
}

function InteractiveLandingFrame() {
  const [activeSpecialDateSlug, setActiveSpecialDateSlug] = useState<
    string | null
  >(null);

  const openSpecialDate = (slug: string) => {
    setActiveSpecialDateSlug(slug);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const backToHome = () => {
    setActiveSpecialDateSlug(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AppShell>
      {activeSpecialDateSlug ? (
        <SpecialDateLandingPage
          key={activeSpecialDateSlug}
          params={getSlugParams(activeSpecialDateSlug)}
          onBackToHome={backToHome}
          onSelectSpecialDate={(item) => openSpecialDate(item.slug)}
        />
      ) : (
        <HomePage onSelectSpecialDate={(item) => openSpecialDate(item.slug)} />
      )}
    </AppShell>
  );
}

function InteractiveSpecialDateFrame({ initialSlug }: { initialSlug: string }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(initialSlug);

  const openSpecialDate = (slug: string) => {
    setActiveSlug(slug);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <AppShell>
      {activeSlug ? (
        <SpecialDateLandingPage
          key={activeSlug}
          params={getSlugParams(activeSlug)}
          onBackToHome={() => {
            setActiveSlug(null);
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          onSelectSpecialDate={(item) => openSpecialDate(item.slug)}
        />
      ) : (
        <HomePage onSelectSpecialDate={(item) => openSpecialDate(item.slug)} />
      )}
    </AppShell>
  );
}

export const Landing_V2: Story = {
  name: "Landing-V2",
  render: () => <InteractiveLandingFrame />,
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/",
      },
    },
  },
};

export const Landing_V2_ToRecipient: Story = {
  name: "Landing-V2-ToRecipient",
  render: () => (
    <AppShell>
      <HomePage initialRecipientMode="other" />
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

export const SpecialDate_NewYearsDay: Story = {
  name: "SpecialDate-NewYearsDay",
  render: () => <InteractiveSpecialDateFrame initialSlug="new-years-day" />,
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
  render: () => <InteractiveSpecialDateFrame initialSlug="mothers-day" />,
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/mothers-day",
      },
    },
  },
};

export const SpecialDate_Anniversary: Story = {
  name: "SpecialDate-Anniversary",
  render: () => <InteractiveSpecialDateFrame initialSlug="anniversary" />,
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/anniversary",
      },
    },
  },
};

export const SpecialDate_Christmas: Story = {
  name: "SpecialDate-Christmas",
  render: () => <InteractiveSpecialDateFrame initialSlug="christmas" />,
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/special-dates/christmas",
      },
    },
  },
};

export const SpecialDate_Christmas_ToRecipient: Story = {
  name: "SpecialDate-Christmas-ToRecipient",
  render: () => (
    <AppShell>
      <SpecialDateLandingPage
        params={getSlugParams("christmas")}
        initialRecipientMode="other"
      />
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
  render: () => <InteractiveSpecialDateFrame initialSlug="valentines-day" />,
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

export const Composer_SpecialDate: Story = {
  name: "Composer-SpecialDate",
  render: () => (
    <AppShell>
      <NewLetterPage initialSpecialDateSlug="christmas" />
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

export const Composer_ToRecipient: Story = {
  name: "Composer-ToRecipient",
  render: () => (
    <AppShell>
      <NewLetterPage initialRecipientMode="other" />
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

export const Success_ToRecipient: Story = {
  name: "Success-ToRecipient",
  render: () => (
    <AppShell>
      <LetterSuccessPage initialLetterId="capsule-sent-transit-2027" />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/success",
      },
    },
  },
};

const sentSealedParams = Promise.resolve({ id: "capsule-sent-transit-2027" });
const sentDeliveredParams = Promise.resolve({
  id: "capsule-sent-delivered-2025",
});
const receivedSealedParams = Promise.resolve({
  id: "capsule-received-unopened-2026",
});
const sharedSealedParams = Promise.resolve({ token: "demo-elena-letter" });
const sharedOpenedParams = Promise.resolve({ token: "demo-marco-letter" });

const sealedLetterParams = Promise.resolve({ id: "capsule-unlocked-2024" });
const sealedPredictionsOnlyParams = Promise.resolve({
  id: "capsule-unlocked-predictions-only",
});
const sealedSimpleParams = Promise.resolve({ id: "capsule-unlocked-simple" });
const openedLetterParams = Promise.resolve({ id: "capsule-revealed-2023" });
const openedSpecialDateLetterParams = Promise.resolve({
  id: "capsule-christmas-2025",
});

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

export const Letter_Sealed_PredictionsOnly: Story = {
  name: "Letter-Sealed-PredictionsOnly",
  render: () => (
    <AppShell>
      <LetterDetailPage params={sealedPredictionsOnlyParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-unlocked-predictions-only",
      },
    },
  },
};

export const Letter_Sealed_Simple: Story = {
  name: "Letter-Sealed-Simple",
  render: () => (
    <AppShell>
      <LetterDetailPage params={sealedSimpleParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-unlocked-simple",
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

export const Letter_Opened_SpecialDate: Story = {
  name: "Letter-Opened-SpecialDate",
  render: () => (
    <AppShell>
      <LetterDetailPage params={openedSpecialDateLetterParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-christmas-2025",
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

export const Vault_SentToOthers: Story = {
  name: "Vault-SentToOthers",
  render: () => (
    <AppShell>
      <DashboardPage initialTab="sent" />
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

export const Vault_Received: Story = {
  name: "Vault-Received",
  render: () => (
    <AppShell>
      <DashboardPage initialTab="received" />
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

export const Letter_Sent_Sealed: Story = {
  name: "Letter-Sent-Sealed",
  render: () => (
    <AppShell>
      <LetterDetailPage params={sentSealedParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-sent-transit-2027",
      },
    },
  },
};

export const Letter_Sent_Delivered: Story = {
  name: "Letter-Sent-Delivered",
  render: () => (
    <AppShell>
      <LetterDetailPage params={sentDeliveredParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-sent-delivered-2025",
      },
    },
  },
};

export const Letter_Received_Sealed: Story = {
  name: "Letter-Received-Sealed",
  render: () => (
    <AppShell>
      <LetterDetailPage params={receivedSealedParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/capsule-received-unopened-2026",
      },
    },
  },
};

export const SharedLetter_Sealed: Story = {
  name: "SharedLetter-Sealed",
  render: () => (
    <AppShell>
      <SharedLetterPage params={sharedSealedParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/shared/demo-elena-letter",
      },
    },
  },
};

export const SharedLetter_Opened: Story = {
  name: "SharedLetter-Opened",
  render: () => (
    <AppShell>
      <SharedLetterPage params={sharedOpenedParams} />
    </AppShell>
  ),
  parameters: {
    nextjs: {
      navigation: {
        pathname: "/letters/shared/demo-marco-letter",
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
