import { useState } from "react";

import type { UserFollowUp } from "@/components/chat-app-shared";

export function useUserFollowUps() {
  const [followUps, setFollowUps] = useState<UserFollowUp[]>([]);
  const [followUpError, setFollowUpError] = useState<string | null>(null);
  const [isLoadingFollowUps, setIsLoadingFollowUps] = useState(false);
  const [isClosingFollowUpId, setIsClosingFollowUpId] = useState<string | null>(null);

  async function refreshUserFollowUps(isAuthenticated: boolean) {
    if (!isAuthenticated) {
      setFollowUps([]);
      setFollowUpError(null);
      setIsLoadingFollowUps(false);
      return;
    }

    setIsLoadingFollowUps(true);
    setFollowUpError(null);

    try {
      const response = await fetch("/api/account/follow-ups", {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json()) as { followUps?: UserFollowUp[]; error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to load your follow-up records.");
      }

      setFollowUps(payload.followUps ?? []);
    } catch (error) {
      setFollowUps([]);
      setFollowUpError(error instanceof Error ? error.message : "Unable to load your follow-up records.");
    } finally {
      setIsLoadingFollowUps(false);
    }
  }

  async function closeFollowUp(followUpId: string) {
    if (isClosingFollowUpId) {
      return;
    }

    setIsClosingFollowUpId(followUpId);
    setFollowUpError(null);

    try {
      const response = await fetch(`/api/account/follow-ups/${followUpId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ state: "closed" }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to close your follow-up record.");
      }

      setFollowUps((current) =>
        current.map((item) => (item.followUpId === followUpId ? { ...item, state: "closed", ownerActionRequired: false } : item)),
      );
    } catch (error) {
      setFollowUpError(error instanceof Error ? error.message : "Unable to close your follow-up record.");
    } finally {
      setIsClosingFollowUpId(null);
    }
  }

  return {
    followUps,
    followUpError,
    isLoadingFollowUps,
    isClosingFollowUpId,
    refreshUserFollowUps,
    closeFollowUp,
  };
}