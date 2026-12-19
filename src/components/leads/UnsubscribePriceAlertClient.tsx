"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { AlertIcon, CheckIcon } from "@/components/ui/Icons";

interface UnsubscribePriceAlertClientProps {
  token: string;
}

type UnsubscribeState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "done"; message: string }
  | { kind: "error"; message: string };

export function UnsubscribePriceAlertClient({
  token,
}: UnsubscribePriceAlertClientProps) {
  const [state, setState] = useState<UnsubscribeState>({ kind: "idle" });

  const handleConfirm = async () => {
    if (state.kind === "submitting" || state.kind === "done") return;
    setState({ kind: "submitting" });

    try {
      const response = await fetch(
        `/api/price-alerts?token=${encodeURIComponent(token)}`,
        { method: "DELETE" }
      );
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (response.ok && data?.ok) {
        setState({
          kind: "done",
          message:
            data.message ??
            "You have been unsubscribed from future price-drop notifications.",
        });
        return;
      }

      setState({
        kind: "error",
        message:
          data?.error ?? "Unable to unsubscribe right now. Please try again.",
      });
    } catch {
      setState({
        kind: "error",
        message: "Network error while processing unsubscribe. Please try again.",
      });
    }
  };

  if (state.kind === "done") {
    return (
      <div
        role="status"
        className="mt-6 flex items-start gap-3 rounded-xl border border-[#156E6C]/25 bg-[#F6FAFA] p-4 text-[15px] text-[#1C1216]"
      >
        <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#156E6C]" />
        <div>
          <p className="font-medium text-[#2A0818]">{state.message}</p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm font-medium text-[#B5174D] underline underline-offset-4 hover:text-[#8E103B]"
          >
            Return to FriendlyToken
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="primary"
          size="md"
          loading={state.kind === "submitting"}
          disabled={state.kind === "submitting"}
          onClick={handleConfirm}
        >
          {state.kind === "submitting"
            ? "Unsubscribing…"
            : "Confirm unsubscribe"}
        </Button>
        <Link
          href="/"
          className="text-sm font-medium text-[#53434A] underline underline-offset-4 hover:text-[#2A0818]"
        >
          Cancel
        </Link>
      </div>

      {state.kind === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#B42334]/25 bg-[#FFF6F7] px-3.5 py-2.5 text-sm text-[#9E1C2B]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}
    </div>
  );
}
