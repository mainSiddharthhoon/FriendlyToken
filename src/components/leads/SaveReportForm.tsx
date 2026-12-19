"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { getPublicReportPath } from "@/lib/reports/public-report";
import { isValidEmailAddress } from "@/lib/validation/lead-schema";
import {
  MONTHLY_SPEND_BAND_OPTIONS,
  type MonthlySpendBand,
} from "@/types/configuration";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  LockIcon,
} from "@/components/ui/Icons";

interface SaveReportFormProps {
  reportId?: string | null;
  publicId?: string | null;
  persisted?: boolean;
}

type DeliveryOutcome =
  | { kind: "idle" }
  | {
      kind: "sent";
      alreadySent: boolean;
      message: string;
      reportPath: string;
      reportUrl: string | null;
    }
  | {
      kind: "failed_but_saved";
      error: string;
      providerDetail?: string;
      reportPath: string;
      reportUrl: string | null;
    }
  | {
      kind: "error";
      error: string;
    };

export function SaveReportForm({
  reportId = null,
  publicId = null,
  persisted = false,
}: SaveReportFormProps) {
  const companyId = useId();
  const roleId = useId();
  const spendBandId = useId();
  const marketingOptInId = useId();

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState<
    MonthlySpendBand | ""
  >("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<DeliveryOutcome>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  const inFlightRef = useRef(false);
  const sentEmailsRef = useRef<Map<string, string | null>>(new Map());

  if (!persisted || !reportId) {
    return (
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#2A0818]/12 bg-[#FFFFFF] px-6 py-4 text-sm text-[#53434A] sm:flex-row sm:items-center">
        <span>
          Report calculated for this browser session. Persistence is currently
          offline, so saving and emailing this report link is unavailable.
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[#706067]">
          <LockIcon className="h-3.5 w-3.5 text-[#156E6C]" />
          No personal details stored
        </span>
      </div>
    );
  }

  const fallbackPath = publicId ? getPublicReportPath(publicId) : null;

  const handleCopyReportLink = async (path: string, fullUrl: string | null) => {
    try {
      const valueToCopy =
        fullUrl ||
        (typeof window !== "undefined"
          ? `${window.location.origin}${path}`
          : path);
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError("Enter an email address to receive your report link.");
      return;
    }
    if (!isValidEmailAddress(trimmedEmail)) {
      setEmailError("Enter a valid email address (for example, alex@company.com).");
      return;
    }

    const normalizedEmail = trimmedEmail.toLowerCase();
    if (sentEmailsRef.current.has(normalizedEmail) && fallbackPath) {
      setEmailError(undefined);
      setOutcome({
        kind: "sent",
        alreadySent: true,
        message: "This saved report link was already sent to that email address.",
        reportPath: fallbackPath,
        reportUrl: sentEmailsRef.current.get(normalizedEmail) ?? null,
      });
      return;
    }

    setEmailError(undefined);
    inFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          ...(publicId ? { publicId } : {}),
          email: normalizedEmail,
          ...(companyName.trim() ? { companyName: companyName.trim() } : {}),
          ...(role.trim() ? { role: role.trim() } : {}),
          ...(monthlySpendBand ? { monthlySpendBand } : {}),
          marketingOptIn,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        leadSaved?: boolean;
        reportSaved?: boolean;
        emailSent?: boolean;
        alreadySent?: boolean;
        publicId?: string | null;
        reportPath?: string | null;
        reportUrl?: string | null;
        providerDetail?: string | null;
        message?: string;
      } | null;

      const resolvedPath =
        data?.reportPath ||
        (data?.publicId ? getPublicReportPath(data.publicId) : null) ||
        fallbackPath;

      if (response.ok && data?.ok && data.emailSent && resolvedPath) {
        sentEmailsRef.current.set(normalizedEmail, data.reportUrl ?? null);
        setOutcome({
          kind: "sent",
          alreadySent: Boolean(data.alreadySent),
          message:
            data.message ?? "Your saved report link has been sent to your email.",
          reportPath: resolvedPath,
          reportUrl: data.reportUrl ?? null,
        });
        return;
      }

      if (data?.reportSaved && resolvedPath) {
        setOutcome({
          kind: "failed_but_saved",
          error:
            data.error ??
            "Your report is saved, but email delivery failed. Open or copy your report link below.",
          providerDetail: data.providerDetail ?? undefined,
          reportPath: resolvedPath,
          reportUrl: data.reportUrl ?? null,
        });
        return;
      }

      if (data?.fieldErrors?.email) {
        setEmailError(data.fieldErrors.email);
      }

      setOutcome({
        kind: "error",
        error:
          data?.error ??
          "Could not send the report right now. Check your details and try again.",
      });
    } catch {
      if (fallbackPath) {
        setOutcome({
          kind: "failed_but_saved",
          error:
            "Network error while sending the email. Your report link is still saved and accessible below.",
          reportPath: fallbackPath,
          reportUrl: null,
        });
      } else {
        setOutcome({
          kind: "error",
          error:
            "Network error while sending your report. Check your connection and try again.",
        });
      }
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div id="save-report-section" className="scroll-mt-24">
      <Card tone="paper" className="p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h3 className="font-display text-2xl font-normal text-[#2A0818] sm:text-[1.75rem]">
            Save &amp; email this report
          </h3>
          <p className="mt-1 text-[15px] text-[#53434A]">
            Send a permanent link to your saved cost breakdown.
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#2A0818]/12 bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#53434A]">
          <LockIcon className="h-3.5 w-3.5 text-[#156E6C]" />
          Email omitted from public link
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              id="save-report-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              label="Email address"
              placeholder="alex@company.com"
              value={email}
              error={emailError}
              disabled={isSubmitting}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) setEmailError(undefined);
              }}
            />
          </div>

          <Button
            type="submit"
            variant="crimson"
            size="md"
            loading={isSubmitting}
            disabled={isSubmitting}
            className="h-11 shrink-0 sm:px-6"
          >
            {isSubmitting
              ? "Sending…"
              : outcome.kind === "failed_but_saved"
              ? "Retry sending email"
              : "Send report link"}
          </Button>
        </div>

        <div className="grid gap-3 pt-1 sm:grid-cols-3">
          <Input
            id={companyId}
            name="companyName"
            type="text"
            autoComplete="organization"
            label="Company (optional)"
            placeholder="Acme Inc"
            maxLength={120}
            value={companyName}
            disabled={isSubmitting}
            onChange={(event) => setCompanyName(event.target.value)}
          />
          <Input
            id={roleId}
            name="role"
            type="text"
            autoComplete="organization-title"
            label="Role (optional)"
            placeholder="Engineering Lead"
            maxLength={120}
            value={role}
            disabled={isSubmitting}
            onChange={(event) => setRole(event.target.value)}
          />
          <Select
            id={spendBandId}
            name="monthlySpendBand"
            label="Monthly AI spend (optional)"
            value={monthlySpendBand}
            disabled={isSubmitting}
            onChange={(event) =>
              setMonthlySpendBand(event.target.value as MonthlySpendBand | "")
            }
          >
            <option value="">Select range</option>
            {MONTHLY_SPEND_BAND_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <label
          htmlFor={marketingOptInId}
          className="flex cursor-pointer items-start gap-2.5 pt-1 text-[14px] leading-snug text-[#53434A]"
        >
          <input
            id={marketingOptInId}
            name="marketingOptIn"
            type="checkbox"
            checked={marketingOptIn}
            disabled={isSubmitting}
            onChange={(event) => setMarketingOptIn(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#2A0818]/30 text-[#B5174D] focus:ring-[#B5174D]"
          />
          <span>
            Notify me occasionally about model price drops and FriendlyToken updates (optional).
          </span>
        </label>
      </form>

      {outcome.kind === "sent" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#156E6C]/30 bg-[#F6FAFA] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#156E6C]" />
            <div>
              <p className="text-[15px] font-medium text-[#2A0818]">
                {outcome.alreadySent
                  ? "Report link already emailed"
                  : "Report sent to your inbox"}
              </p>
              <p className="mt-0.5 text-sm text-[#53434A]">{outcome.message}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href={outcome.reportPath}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2A0818] px-4 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#3E0D24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
            >
              Open saved report
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() =>
                handleCopyReportLink(outcome.reportPath, outcome.reportUrl)
              }
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#2A0818]/20 bg-[#FFFFFF] px-4 text-xs font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-[#156E6C]" />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {outcome.kind === "failed_but_saved" && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#B42334]/25 bg-[#FFF6F7] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#B42334]" />
            <div>
              <p className="text-[15px] font-medium text-[#2A0818]">
                Report saved, but email delivery failed
              </p>
              <p className="mt-0.5 text-sm text-[#53434A]">{outcome.error}</p>
              {outcome.providerDetail && (
                <p className="mt-1 font-mono text-xs text-[#9E1C2B]">
                  {outcome.providerDetail}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href={outcome.reportPath}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2A0818] px-4 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#3E0D24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
            >
              Open saved report
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() =>
                handleCopyReportLink(outcome.reportPath, outcome.reportUrl)
              }
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#2A0818]/20 bg-[#FFFFFF] px-4 text-xs font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-[#156E6C]" />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {outcome.kind === "error" && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-5 flex items-start gap-3 rounded-xl border border-[#B42334]/25 bg-[#FFF6F7] px-4 py-3 text-sm text-[#9E1C2B]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{outcome.error}</span>
        </div>
      )}
      </Card>
    </div>
  );
}
