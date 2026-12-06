"use client";

import React, { use, useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { useTimeEcho } from "@/lib/context/TimeEchoContext";
import { cn, formatLocaleDate } from "@/lib/utils";
import { Stamp, StampPickerModal } from "@/components/stamps";
import { ArchivalLoader } from "@/components/ui/ArchivalLoader";
import { ArchivalDatePicker } from "@/components/ui/ArchivalDatePicker";
import { Slider } from "@/components/ui/Slider";
import {
  InspirationPromptLabel,
  getInspirationBySlug,
  getRandomInspiration,
  getLocalizedInspirationText,
} from "@/features/capsules";
import {
  SpecialDateCard,
  SpecialDateIllustration,
  SpecialDatePromptComposer,
  getIllustrationBackdropClass,
  getSpecialDateBySlug,
  getUpcomingSpecialDates,
  getInitialDraftForPrompts,
  buildStructuredPromptAnswers,
  PromptAnswerDraftMap,
  PromptAnswerDraftValue,
} from "@/features/special-dates";

interface SpecialDateLandingPageProps {
  params: Promise<{ slug: string }>;
}

export default function SpecialDateLandingPage({
  params,
}: SpecialDateLandingPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { locale, createCapsule, t } = useTimeEcho();

  const specialDate = useMemo(
    () => getSpecialDateBySlug(slug, locale),
    [slug, locale],
  );

  const otherSpecialDates = useMemo(
    () =>
      getUpcomingSpecialDates(locale, { limit: 12 })
        .filter((item) => item.slug !== slug)
        .slice(0, 4),
    [locale, slug],
  );

  const [drafts, setDrafts] = useState<PromptAnswerDraftMap>(() =>
    specialDate ? getInitialDraftForPrompts(specialDate.prompts) : {},
  );
  const [content, setContent] = useState("");
  const [email, setEmail] = useState("");
  const [selectedHorizonDays, setSelectedHorizonDays] = useState<number>(365);
  const [minCustomDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [customDate, setCustomDate] = useState<string>(minCustomDate);
  const [showCustomDate, setShowCustomDate] = useState<boolean>(false);
  const [selectedStampId, setSelectedStampId] = useState<string | null>(null);
  const [isStampPickerOpen, setIsStampPickerOpen] = useState<boolean>(false);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);

  const [happiness, setHappiness] = useState(6);
  const [anxiety, setAnxiety] = useState(4);
  const [motivation, setMotivation] = useState(7);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const selectedPrompt = getInspirationBySlug(selectedPromptId);

  if (!specialDate) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-6 font-ui animate-fade-in text-foreground">
        <div className="paper-sheet rounded-xs border border-crease p-8 space-y-4">
          <h1 className="font-serif-editorial text-3xl font-semibold text-foreground">
            {t("specialDates.notFoundTitle")}
          </h1>
          <p className="text-xs sm:text-sm font-letter text-foreground-muted leading-relaxed">
            {t("specialDates.notFoundDesc")}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xs bg-wax hover:bg-wax-hover text-on-wax text-xs font-letter font-semibold uppercase tracking-widest transition-colors"
            >
              <ArrowLeft size={14} />
              <span>{t("specialDates.backToHome")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedOccurrenceDate = formatLocaleDate(
    `${specialDate.occurrenceDate}T12:00:00`,
    locale,
  );
  const currentDateFormatted = formatLocaleDate(
    new Date().toISOString(),
    locale,
  );

  const letterPlaceholderHorizon = (() => {
    if (showCustomDate) {
      if (customDate) {
        return t("landing.letterPlaceholderHorizonCustom", {
          date: formatLocaleDate(`${customDate}T12:00:00`, locale),
        });
      }
      return t("landing.letterPlaceholderHorizonFuture");
    }
    switch (selectedHorizonDays) {
      case 180:
        return t("landing.letterPlaceholderHorizon6m");
      case 1095:
        return t("landing.letterPlaceholderHorizon3y");
      case 1825:
        return t("landing.letterPlaceholderHorizon5y");
      case 365:
      default:
        return t("landing.letterPlaceholderHorizon1y");
    }
  })();

  const handleChangeAnswer = (
    promptSlug: string,
    val: PromptAnswerDraftValue,
  ) => {
    setDrafts((prev) => ({ ...prev, [promptSlug]: val }));
  };

  const handlePresetDate = (days: number) => {
    setSelectedHorizonDays(days);
    setShowCustomDate(false);
  };

  const handleToggleCustomDate = () => {
    setShowCustomDate(true);
    setSelectedHorizonDays(0);
    if (!customDate || customDate < minCustomDate) {
      setCustomDate(minCustomDate);
    }
  };

  const handleStartWritingClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const annex = document.getElementById("special-date-composer-annex");
    if (annex) {
      annex.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      contentTextareaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const words = content.trim()
      ? content.trim().split(/\s+/).filter(Boolean)
      : [];
    if (
      words.some((w) => w.length > 45) ||
      words.length < 10 ||
      content.trim().length < 80
    ) {
      contentTextareaRef.current?.focus();
      return;
    }

    if (!email.trim()) return;

    setIsSubmitting(true);

    let scheduledDateStr = "";
    if (showCustomDate) {
      if (!customDate || customDate < minCustomDate) {
        setIsSubmitting(false);
        return;
      }
      scheduledDateStr = customDate;
    } else {
      const deliverDate = new Date();
      deliverDate.setDate(deliverDate.getDate() + (selectedHorizonDays || 365));
      scheduledDateStr = `${deliverDate.getFullYear()}-${String(deliverDate.getMonth() + 1).padStart(2, "0")}-${String(deliverDate.getDate()).padStart(2, "0")}`;
    }

    const promptAnswers = buildStructuredPromptAnswers(
      specialDate.prompts,
      drafts,
    );

    try {
      const createdLetter = await createCapsule({
        title: specialDate.title,
        content,
        email,
        scheduledAt: scheduledDateStr,
        stampId: selectedStampId || undefined,
        emotionalSnapshot: {
          happinessLevel: happiness,
          anxietyLevel: anxiety,
          motivationLevel: motivation,
        },
        predictions: [],
        specialDate: {
          slug: specialDate.slug,
          title: specialDate.title,
          category: specialDate.category,
          illustrationKey: specialDate.illustrationKey,
        },
        promptAnswers,
      });

      router.push(`/letters/success?id=${encodeURIComponent(createdLetter.id)}`);
    } catch {
      setIsSubmitting(false);
    }
  };

  const charCount = content.length;
  const contentWords = content.trim()
    ? content.trim().split(/\s+/).filter(Boolean)
    : [];
  const contentError = (() => {
    if (!content.trim()) {
      return t("composer.errors.contentRequired");
    }
    if (contentWords.some((w) => w.length > 45)) {
      return t("composer.errors.wordTooLong");
    }
    if (contentWords.length < 10) {
      return t("composer.errors.contentMinWords");
    }
    if (content.trim().length < 80) {
      return t("landing.minCharsError");
    }
    return null;
  })();
  const showContentError = Boolean(contentError) && hasAttemptedSubmit;
  const counterProgress = Math.min(100, (charCount / 80) * 100);
  const counterText =
    charCount === 0
      ? t("landing.counterEmpty")
      : charCount < 80
        ? t("landing.counterProgress", { remaining: 80 - charCount })
        : t("landing.counterReady", { count: charCount });

  return (
    <div className="space-y-20 max-w-6xl mx-auto -mt-4 font-ui animate-fade-in text-foreground">
      <div className="space-y-6 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-letter uppercase tracking-wider text-foreground-muted hover:text-wax transition-colors"
        >
          <ArrowLeft size={13} />
          <span>{t("specialDates.backToHome")}</span>
        </Link>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Special Date Hero */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="space-y-4">
              <div
                className={cn(
                  "w-full h-36 sm:h-40 rounded-sm border flex items-center justify-center relative overflow-hidden",
                  getIllustrationBackdropClass(specialDate.illustrationKey),
                )}
              >
                <SpecialDateIllustration
                  illustrationKey={specialDate.illustrationKey}
                  className="w-24 h-24"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="postmark-stamp text-[10px] py-0.5 px-2.5">
                  {formattedOccurrenceDate}
                </span>
                <span className="text-[10px] font-letter uppercase tracking-wider text-foreground-muted">
                  {t(`specialDates.categories.${specialDate.category}`)}
                </span>
              </div>

              <h1 className="font-serif-editorial text-[2rem] sm:text-5xl font-normal text-foreground leading-[1.1] tracking-tight">
                {specialDate.title}
              </h1>

              <p className="font-serif-editorial italic text-lg sm:text-xl text-foreground-muted leading-snug">
                {specialDate.description}
              </p>
            </div>

            <a
              href="#special-date-composer-annex"
              onClick={handleStartWritingClick}
              className="lg:hidden w-full bg-wax hover:bg-wax-hover text-on-wax rounded-xs px-6 py-3 text-xs font-semibold tracking-widest uppercase font-letter inline-flex items-center justify-center gap-2 shadow-xs min-h-[48px] transition-colors"
            >
              {t("specialDates.landingHeroCta")}
            </a>

            <div className="paper-sheet rounded-xs border border-crease border-l-4 border-l-wax p-4 sm:p-5 space-y-2.5">
              <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-foreground leading-snug">
                {t("specialDates.landingGuideTitle")}
              </h2>
              <p className="text-xs font-letter text-foreground-muted leading-relaxed">
                {t("specialDates.landingGuideDesc")}
              </p>
              <p className="text-[11px] font-letter uppercase tracking-wider font-semibold text-wax pt-1">
                {t("specialDates.includedQuestions", {
                  count: specialDate.prompts.length,
                })}
              </p>
            </div>

            <ul className="hidden sm:block space-y-2.5 border-t border-crease pt-4 text-xs font-letter text-foreground-muted leading-relaxed">
              <li>
                <span className="font-semibold uppercase tracking-wider text-foreground">
                  {t("landing.trustPrivate")}.
                </span>{" "}
                {t("landing.trustPrivateDesc")}
              </li>
              <li>
                <span className="font-semibold uppercase tracking-wider text-foreground">
                  {t("landing.trustSchedule")}.
                </span>{" "}
                {t("landing.trustScheduleDesc")}
              </li>
            </ul>
          </div>

          {/* Right Column: Special Date Letter Composer with Fixed Questions */}
          <div className="lg:col-span-7 paper-sheet rounded-xs p-4 sm:p-8 space-y-6 border border-crease">
            <div className="flex items-start justify-between border-b border-crease pb-4 gap-4">
              <div>
                <h2 className="font-serif-editorial text-2xl text-foreground font-semibold">
                  {t("specialDates.landingComposerTitle", {
                    title: specialDate.title,
                  })}
                </h2>
                <span className="postmark-stamp text-xs py-0.5 px-2.5 inline-block mt-2">
                  {currentDateFormatted}
                </span>
                {!selectedStampId && (
                  <p className="mt-2 max-w-[24ch] text-[11px] font-letter text-foreground-muted leading-snug">
                    {t("landing.stampHint")}
                  </p>
                )}
              </div>

              <div className="shrink-0 flex flex-col items-center">
                {selectedStampId ? (
                  <div className="flex flex-col items-center">
                    <Stamp
                      id={selectedStampId}
                      size="md"
                      interactive
                      rotation={2.5}
                      onClick={() => setIsStampPickerOpen(true)}
                    />
                    <button
                      type="button"
                      onClick={() => setIsStampPickerOpen(true)}
                      className="mt-1 font-letter text-[10px] text-foreground-muted hover:text-ink transition-colors cursor-pointer"
                    >
                      {t("stamps.changeStamp")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsStampPickerOpen(true)}
                    aria-label={t("stamps.addStamp")}
                    className="w-[72px] h-[90px] border-2 border-dashed border-crease hover:border-wax hover:bg-manila/50 rounded-xs flex flex-col items-center justify-center gap-1.5 text-foreground-muted hover:text-wax transition-all cursor-pointer group select-none shadow-2xs"
                  >
                    <div className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                      +
                    </div>
                    <span className="font-letter text-[9px] uppercase tracking-wider font-semibold text-center leading-tight px-1">
                      {t("stamps.addStamp")}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <SpecialDatePromptComposer
                specialDate={specialDate}
                prompts={specialDate.prompts}
                drafts={drafts}
                onChangeAnswer={handleChangeAnswer}
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="special-date-letter-content"
                    className="text-xs font-letter font-semibold text-foreground uppercase tracking-wider block"
                  >
                    {t("landing.yourLetter")}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPrompt = getRandomInspiration(selectedPromptId);
                      setSelectedPromptId(nextPrompt.slug);
                      requestAnimationFrame(() => {
                        contentTextareaRef.current?.focus();
                      });
                    }}
                    aria-label={t("inspireMe.buttonAria")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs border border-crease bg-manila/50 hover:border-wax hover:bg-manila text-foreground font-letter text-[11px] font-semibold tracking-wider transition-colors cursor-pointer"
                  >
                    <Sparkles size={13} className="text-wax shrink-0" />
                    <span>{t("inspireMe.buttonLabel")}</span>
                  </button>
                </div>
                {selectedPrompt && (
                  <InspirationPromptLabel
                    promptText={getLocalizedInspirationText(
                      selectedPrompt,
                      locale,
                    )}
                    onRemove={() => setSelectedPromptId(null)}
                  />
                )}
                <textarea
                  id="special-date-letter-content"
                  ref={contentTextareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    selectedPrompt
                      ? ""
                      : t("landing.letterPlaceholderGuide", {
                          horizon: letterPlaceholderHorizon,
                        })
                  }
                  rows={7}
                  maxLength={2000}
                  required
                  aria-invalid={showContentError}
                  aria-describedby={
                    showContentError
                      ? "special-date-content-error special-date-content-counter"
                      : "special-date-content-counter"
                  }
                  className={cn(
                    "w-full p-4 sm:p-5 border rounded-xs font-letter text-base sm:text-sm leading-loose text-foreground placeholder:text-foreground-muted focus:outline-none transition-all shadow-inner bg-transparent",
                    showContentError
                      ? "border-wax bg-wax/5 focus:border-wax"
                      : "border-crease focus:border-wax",
                  )}
                />
                <div className="h-0.5 w-full bg-crease/60" aria-hidden="true">
                  <div
                    className="h-full bg-ink transition-[width] duration-200"
                    style={{ width: `${counterProgress}%` }}
                  />
                </div>
                <div className="flex justify-between items-start gap-3 text-[11px] font-letter text-foreground-muted pt-1">
                  <span className="italic">{t("landing.onlyYouCanSee")}</span>
                  <span
                    id="special-date-content-counter"
                    className={cn(
                      "text-right transition-colors",
                      charCount >= 80
                        ? "text-ink font-semibold"
                        : "text-foreground-muted",
                    )}
                  >
                    {counterText}
                  </span>
                </div>
                {showContentError && (
                  <p
                    id="special-date-content-error"
                    className="text-[11px] font-letter text-wax pt-0.5 animate-fade-in"
                    aria-live="polite"
                  >
                    {contentError}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <label className="text-xs font-letter font-semibold text-foreground uppercase tracking-wider block">
                  {t("landing.whenToReceive")}
                </label>
                <div
                  role="group"
                  aria-label={t("landing.deliveryDateAria")}
                  className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-letter"
                >
                  <button
                    type="button"
                    onClick={() => handlePresetDate(180)}
                    aria-pressed={selectedHorizonDays === 180 && !showCustomDate}
                    className={cn(
                      "py-2 min-h-[44px] rounded-xs uppercase tracking-wider transition-all cursor-pointer border",
                      selectedHorizonDays === 180 && !showCustomDate
                        ? "border-wax bg-wax text-on-wax font-semibold"
                        : "border-crease hover:bg-manila/50 text-foreground",
                    )}
                  >
                    {t("landing.horizonMonths6")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetDate(365)}
                    aria-pressed={selectedHorizonDays === 365 && !showCustomDate}
                    className={cn(
                      "py-2 min-h-[44px] rounded-xs uppercase tracking-wider transition-all cursor-pointer border",
                      selectedHorizonDays === 365 && !showCustomDate
                        ? "border-wax bg-wax text-on-wax font-semibold"
                        : "border-crease hover:bg-manila/50 text-foreground",
                    )}
                  >
                    {t("landing.horizonYear1")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetDate(1095)}
                    aria-pressed={
                      selectedHorizonDays === 1095 && !showCustomDate
                    }
                    className={cn(
                      "py-2 min-h-[44px] rounded-xs uppercase tracking-wider transition-all cursor-pointer border",
                      selectedHorizonDays === 1095 && !showCustomDate
                        ? "border-wax bg-wax text-on-wax font-semibold"
                        : "border-crease hover:bg-manila/50 text-foreground",
                    )}
                  >
                    {t("landing.horizonYears3")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetDate(1825)}
                    aria-pressed={
                      selectedHorizonDays === 1825 && !showCustomDate
                    }
                    className={cn(
                      "py-2 min-h-[44px] rounded-xs uppercase tracking-wider transition-all cursor-pointer border",
                      selectedHorizonDays === 1825 && !showCustomDate
                        ? "border-wax bg-wax text-on-wax font-semibold"
                        : "border-crease hover:bg-manila/50 text-foreground",
                    )}
                  >
                    {t("landing.horizonYears5")}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleCustomDate}
                    aria-pressed={showCustomDate}
                    className={cn(
                      "col-span-2 sm:col-span-1 py-2 min-h-[44px] rounded-xs uppercase tracking-wider transition-all cursor-pointer border",
                      showCustomDate
                        ? "border-wax bg-wax text-on-wax font-semibold"
                        : "border-crease hover:bg-manila/50 text-foreground",
                    )}
                  >
                    {t("landing.customDate")}
                  </button>
                </div>

                {showCustomDate && (
                  <div className="animate-fade-in pt-1">
                    <div className="archival-folder rounded-xs p-3 border border-crease">
                      <label
                        htmlFor="special-date-custom-date"
                        className="text-xs text-foreground-muted font-letter uppercase tracking-wider block mb-1 font-semibold"
                      >
                        {t("landing.chooseSpecificDate")}
                      </label>
                      <ArchivalDatePicker
                        id="special-date-custom-date"
                        value={customDate}
                        onChange={setCustomDate}
                        min={minCustomDate}
                        locale={locale}
                        placeholder={t("landing.chooseSpecificDate")}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-crease pt-5 space-y-3">
                <div className="border-b border-crease pb-2 space-y-0.5">
                  <h3 className="font-serif-editorial text-lg font-semibold text-foreground">
                    {t("landing.feelTitle")}
                  </h3>
                  <p className="text-[11px] font-letter text-foreground-muted">
                    {t("landing.feelHint")}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded-xs px-2 sm:px-3 py-2 bg-crease/15 border border-crease/60">
                    <Slider
                      label={t("landing.happiness")}
                      value={happiness}
                      onChange={setHappiness}
                    />
                  </div>
                  <div className="rounded-xs px-2 sm:px-3 py-2 bg-crease/15 border border-crease/60">
                    <Slider
                      label={t("landing.anxiety")}
                      value={anxiety}
                      onChange={setAnxiety}
                      accentColor="ink"
                    />
                  </div>
                  <div className="rounded-xs px-2 sm:px-3 py-2 bg-crease/15 border border-crease/60">
                    <Slider
                      label={t("landing.motivation")}
                      value={motivation}
                      onChange={setMotivation}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <label
                  htmlFor="special-date-email"
                  className="text-xs font-letter font-semibold text-foreground uppercase tracking-wider block"
                >
                  {t("landing.whereDeliverEmail")}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="special-date-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("landing.emailPlaceholder")}
                    required
                    className="w-full paper-sheet rounded-xs px-3.5 py-2.5 text-base sm:text-xs font-letter text-foreground border border-crease placeholder:text-foreground-muted focus:border-wax focus:outline-none min-h-[44px]"
                    autoComplete="email"
                    inputMode="email"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      "bg-wax hover:bg-wax-hover text-on-wax rounded-xs px-6 py-3 text-xs font-semibold tracking-widest uppercase font-letter inline-flex items-center justify-center gap-2 border-none shadow-xs shrink-0 min-h-[44px] cursor-pointer transition-colors",
                      isSubmitting && "opacity-60 cursor-not-allowed",
                    )}
                  >
                    <span>
                      {isSubmitting
                        ? t("landing.sealing")
                        : t("landing.sealAndSend")}
                    </span>
                    <Mail size={15} />
                  </button>
                </div>
              </div>

              <p className="flex items-center gap-2.5 text-[11px] font-letter text-foreground-muted">
                <span className="postmark-stamp text-[10px] py-0.5 px-2 inline-block">
                  {t("landing.freeBadge")}
                </span>
                <span>{t("landing.freeNote")}</span>
              </p>

              <div className="flex items-center justify-center gap-2 text-[11px] font-letter text-foreground-muted pt-2 border-t border-crease">
                <ShieldCheck size={14} className="text-ink" />
                <span>{t("landing.privateAndEncrypted")}</span>
              </div>
            </form>
          </div>
        </section>
      </div>

      {/* Explore Other Special Dates */}
      {otherSpecialDates.length > 0 && (
        <section className="space-y-6 border-t border-crease pt-12">
          <div className="text-center space-y-1.5 max-w-lg mx-auto">
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
              {t("specialDates.otherDatesTitle")}
            </h2>
            <p className="text-xs font-letter text-foreground-muted leading-relaxed">
              {t("specialDates.otherDatesSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherSpecialDates.map((item) => (
              <SpecialDateCard
                key={item.slug}
                specialDate={item}
                className="min-w-0"
              />
            ))}
          </div>
        </section>
      )}

      <section
        aria-label={t("common.appName")}
        className="max-w-5xl mx-auto px-4 border-t border-crease pt-8 text-center space-y-3"
      >
        <div className="flex items-center justify-center gap-1.5 text-xl font-serif-editorial text-foreground select-none font-semibold">
          <span>TimeEcho</span>
        </div>
        <p className="text-xs font-letter text-foreground-muted leading-relaxed">
          {t("footer.sentWithHope")}
        </p>
      </section>

      {isSubmitting && (
        <ArchivalLoader
          variant="full"
          className="fixed inset-0 z-50"
          title={t("composer.sealingVaultModalTitle")}
          subtitle={t("composer.sealingVaultModalDesc")}
        />
      )}

      <StampPickerModal
        isOpen={isStampPickerOpen}
        onClose={() => setIsStampPickerOpen(false)}
        selectedStampId={selectedStampId || undefined}
        onSelectStamp={(id) => setSelectedStampId(id || null)}
      />
    </div>
  );
}
