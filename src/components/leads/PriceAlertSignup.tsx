"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { isValidEmailAddress } from "@/lib/validation/lead-schema";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AlertIcon, CheckIcon } from "@/components/ui/Icons";

interface PriceAlertSignupProps {
  trackedModelIds: string[];
}

type AlertOutcome =
  | { kind: "idle" }
  | {
      kind: "saved";
      alreadySubscribed: boolean;
      message: string;
      monitoringNotice: string;
    }
  | { kind: "error"; error: string };

export function PriceAlertSignup({ trackedModelIds }: PriceAlertSignupProps) {
  const emailId = useId();
  const consentId = useId();
  const uniqueModels = useMemo(
    () => Array.from(new Set(trackedModelIds)).sort(),
    [trackedModelIds]
  );

  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [consentError, setConsentError] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<AlertOutcome>({ kind: "idle" });
  const inFlightRef = useRef(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    const trimmedEmail = email.trim();
    let hasError = false;

    if (!trimmedEmail || !isValidEmailAddress(trimmedEmail)) {
      setEmailError("Enter a valid email address (for example, alex@company.com).");
      hasError = true;
    } else {
      setEmailError(undefined);
    }

    if (!consent) {
      setConsentError("Confirm consent to save your stack for price-drop updates.");
      hasError = true;
    } else {
      setConsentError(undefined);
    }

    if (hasError || uniqueModels.length === 0) return;

    inFlightRef.current = true;
    setIsSubmitting(true);
    setOutcome({ kind: "idle" });

    try {
      const response = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail.toLowerCase(),
          stackModelIds: uniqueModels,
          consent: true,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        alreadySubscribed?: boolean;
        message?: string;
        monitoringNotice?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (response.ok && data?.ok) {
        setOutcome({
          kind: "saved",
          alreadySubscribed: Boolean(data.alreadySubscribed),
          message:
            data.message ?? "Saved your stack for future price-drop updates.",
          monitoringNotice:
            data.monitoringNotice ??
            "Catalogue-change monitoring requires CRON_SECRET and a verified sender domain before scheduled alerts run.",
        });
        return;
      }

      if (data?.fieldErrors?.email) setEmailError(data.fieldErrors.email);
      if (data?.fieldErrors?.consent) setConsentError(data.fieldErrors.consent);

      setOutcome({
        kind: "error",
        error:
          data?.error ??
          "Could not save your alert preference right now. Please try again.",
      });
    } catch {
      setOutcome({
        kind: "error",
        error: "Network error while saving your preference. Please try again.",
      });
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#2A0818]/12 bg-[#FFFFFF] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[15px] font-medium text-[#2A0818]">
          Tell me when prices drop for my stack
        </span>
        {uniqueModels.length > 0 && (
          <span translate="no" className="font-mono text-xs text-[#706067]">
            {uniqueModels.join(", ")}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              id={emailId}
              name="priceAlertEmail"
              type="email"
              autoComplete="email"
              placeholder="alex@company.com"
              aria-label="Email address for price-drop updates"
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
            variant="primary"
            size="md"
            loading={isSubmitting}
            disabled={isSubmitting || uniqueModels.length === 0}
            className="h-11 shrink-0"
          >
            {isSubmitting ? "Saving…" : "Save alert"}
          </Button>
        </div>

        <label
          htmlFor={consentId}
          className="flex cursor-pointer items-start gap-2.5 text-sm text-[#53434A]"
        >
          <input
            id={consentId}
            name="priceAlertConsent"
            type="checkbox"
            checked={consent}
            disabled={isSubmitting}
            onChange={(event) => {
              setConsent(event.target.checked);
              if (consentError) setConsentError(undefined);
            }}
            className="mt-0.5 h-4 w-4 rounded border-[#2A0818]/30 text-[#156E6C] focus:ring-[#156E6C]"
          />
          <span>
            I consent to storing my email for future price-drop updates on these
            models.
          </span>
        </label>

        {consentError && (
          <p role="alert" className="text-[13.5px] font-medium text-[#B42334]">
            {consentError}
          </p>
        )}
      </form>

      {outcome.kind === "saved" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-[#156E6C]/25 bg-[#F6FAFA] px-3.5 py-2.5 text-sm text-[#1C1216]"
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#156E6C]" />
          <div>
            <p className="font-medium text-[#2A0818]">{outcome.message}</p>
            <p className="mt-0.5 text-xs text-[#53434A]">
              {outcome.monitoringNotice}
            </p>
          </div>
        </div>
      )}

      {outcome.kind === "error" && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-[#B42334]/25 bg-[#FFF6F7] px-3.5 py-2.5 text-sm text-[#9E1C2B]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{outcome.error}</span>
        </div>
      )}
    </div>
  );
}
