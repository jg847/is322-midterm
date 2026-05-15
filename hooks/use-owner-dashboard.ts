import { useState } from "react";

import type {
  AdminDashboardData,
  BookingIntakeStatus,
  CurrentUser,
  FollowUpState,
  HomepageContent,
  LeadStatus,
  McpToolRegistryEntry,
  McpToolRegistryPayload,
  RetentionCleanupResult,
} from "@/components/chat-app-shared";

type UseOwnerDashboardOptions = {
  onCurrentUserChange: (user: CurrentUser | null) => void;
};

export function useOwnerDashboard({ onCurrentUserChange }: UseOwnerDashboardOptions) {
  const [canBootstrapOwner, setCanBootstrapOwner] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [toolRegistry, setToolRegistry] = useState<McpToolRegistryEntry[] | null>(null);
  const [toolRegistryError, setToolRegistryError] = useState<string | null>(null);
  const [isLoadingToolRegistry, setIsLoadingToolRegistry] = useState(false);
  const [isUpdatingLeadId, setIsUpdatingLeadId] = useState<string | null>(null);
  const [isUpdatingFollowUpId, setIsUpdatingFollowUpId] = useState<string | null>(null);
  const [isUpdatingBookingId, setIsUpdatingBookingId] = useState<string | null>(null);
  const [isRunningRetentionCleanup, setIsRunningRetentionCleanup] = useState(false);
  const [retentionCleanupResult, setRetentionCleanupResult] = useState<RetentionCleanupResult | null>(null);
  const [isExportingAccountId, setIsExportingAccountId] = useState<string | null>(null);
  const [isDeletingAccountId, setIsDeletingAccountId] = useState<string | null>(null);
  const [isUpdatingSiteTheme, setIsUpdatingSiteTheme] = useState(false);
  const [isUpdatingHomepageContent, setIsUpdatingHomepageContent] = useState(false);

  async function refreshAdminState() {
    const bootstrapResponse = await fetch("/api/admin/bootstrap-owner", {
      method: "GET",
      cache: "no-store",
    });
    const bootstrapPayload = (await bootstrapResponse.json()) as {
      currentUser?: CurrentUser;
      canBootstrapOwner?: boolean;
    };

    if (bootstrapPayload.currentUser) {
      onCurrentUserChange(bootstrapPayload.currentUser);
    }

    setCanBootstrapOwner(Boolean(bootstrapPayload.canBootstrapOwner));

    if (bootstrapPayload.currentUser?.role === "owner_admin") {
      setIsLoadingDashboard(true);
      setIsLoadingToolRegistry(true);
      setDashboardError(null);
      setToolRegistryError(null);

      try {
        const [dashboardResponse, toolRegistryResponse] = await Promise.all([
          fetch("/api/admin/dashboard", {
            method: "GET",
            cache: "no-store",
          }),
          fetch("/api/mcp/tools", {
            method: "GET",
            cache: "no-store",
          }),
        ]);
        const dashboardPayload = (await dashboardResponse.json()) as AdminDashboardData & { error?: string };
        const toolRegistryPayload = (await toolRegistryResponse.json()) as McpToolRegistryPayload & { error?: string };

        if (!dashboardResponse.ok) {
          throw new Error(dashboardPayload.error ?? "Unable to load admin dashboard.");
        }

        setDashboard(dashboardPayload);

        if (!toolRegistryResponse.ok) {
          throw new Error(toolRegistryPayload.error ?? "Unable to load MCP tool registry.");
        }

        setToolRegistry(toolRegistryPayload.servers);
      } catch (error) {
        setDashboard(null);
        setDashboardError(error instanceof Error ? error.message : "Unable to load admin dashboard.");
        setToolRegistry(null);
        setToolRegistryError(error instanceof Error ? error.message : "Unable to load MCP tool registry.");
      } finally {
        setIsLoadingDashboard(false);
        setIsLoadingToolRegistry(false);
      }
    } else {
      setDashboard(null);
      setToolRegistry(null);
      setToolRegistryError(null);
      setIsLoadingToolRegistry(false);
    }
  }

  async function bootstrapOwner(refreshConversations: () => Promise<void>) {
    setDashboardError(null);

    const response = await fetch("/api/admin/bootstrap-owner", {
      method: "POST",
    });
    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setDashboardError(payload.error ?? "Unable to claim owner access.");
      return;
    }

    await refreshConversations();
    await refreshAdminState();
  }

  async function updateFollowUpStateRequest(followUpId: string, state: FollowUpState) {
    if (isUpdatingFollowUpId) {
      return;
    }

    setIsUpdatingFollowUpId(followUpId);
    setDashboardError(null);

    try {
      const response = await fetch(`/api/follow-ups/${followUpId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ state }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update follow-up state.");
      }

      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to update follow-up state.");
    } finally {
      setIsUpdatingFollowUpId(null);
    }
  }

  async function updateLeadStateRequest(leadId: string, status: LeadStatus) {
    if (isUpdatingLeadId) {
      return;
    }

    setIsUpdatingLeadId(leadId);
    setDashboardError(null);

    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update lead status.");
      }

      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to update lead status.");
    } finally {
      setIsUpdatingLeadId(null);
    }
  }

  async function updateBookingStateRequest(intakeId: string, status: BookingIntakeStatus) {
    if (isUpdatingBookingId) {
      return;
    }

    setIsUpdatingBookingId(intakeId);
    setDashboardError(null);

    try {
      const response = await fetch(`/api/booking-intake/${intakeId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update booking status.");
      }

      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to update booking status.");
    } finally {
      setIsUpdatingBookingId(null);
    }
  }

  async function runRetentionCleanupRequest() {
    if (isRunningRetentionCleanup) {
      return;
    }

    setIsRunningRetentionCleanup(true);
    setDashboardError(null);

    try {
      const response = await fetch("/api/admin/retention-cleanup", {
        method: "POST",
      });
      const payload = (await response.json()) as { result?: RetentionCleanupResult; error?: string };

      if (!response.ok || !payload.result) {
        throw new Error(payload.error ?? "Unable to run retention cleanup.");
      }

      setRetentionCleanupResult(payload.result);
      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to run retention cleanup.");
    } finally {
      setIsRunningRetentionCleanup(false);
    }
  }

  async function exportAccountRequest(userId: string) {
    if (isExportingAccountId || isDeletingAccountId) {
      return;
    }

    setIsExportingAccountId(userId);
    setDashboardError(null);

    try {
      const response = await fetch(`/api/admin/accounts/${userId}/export`, {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json()) as Record<string, unknown> & { error?: string; user?: { userId?: string } };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to export account.");
      }

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ai-chatbot-admin-export-${payload.user?.userId ?? userId}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to export account.");
    } finally {
      setIsExportingAccountId(null);
    }
  }

  async function deleteAccountRequest(userId: string) {
    if (isDeletingAccountId || isExportingAccountId) {
      return;
    }

    if (!window.confirm("Delete this user account and all linked conversations, leads, bookings, and follow-up records? This cannot be undone.")) {
      return;
    }

    setIsDeletingAccountId(userId);
    setDashboardError(null);

    try {
      const response = await fetch(`/api/admin/accounts/${userId}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to delete account.");
      }

      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to delete account.");
    } finally {
      setIsDeletingAccountId(null);
    }
  }

  async function updateSiteThemeAction(action: "undo" | "reset") {
    if (isUpdatingSiteTheme) {
      return;
    }

    setIsUpdatingSiteTheme(true);
    setDashboardError(null);

    try {
      const response = await fetch("/api/admin/site-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update site theme settings.");
      }

      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to update site theme settings.");
    } finally {
      setIsUpdatingSiteTheme(false);
    }
  }

  async function updateHomepageContentRequest(homepageContent: HomepageContent) {
    if (isUpdatingHomepageContent) {
      return;
    }

    setIsUpdatingHomepageContent(true);
    setDashboardError(null);

    try {
      const response = await fetch("/api/admin/site-content/homepage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ homepageContent }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update homepage content.");
      }

      await refreshAdminState();
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Unable to update homepage content.");
    } finally {
      setIsUpdatingHomepageContent(false);
    }
  }

  function clearOwnerState() {
    setCanBootstrapOwner(false);
    setDashboard(null);
    setDashboardError(null);
    setIsLoadingDashboard(false);
    setIsUpdatingLeadId(null);
    setIsUpdatingFollowUpId(null);
    setIsUpdatingBookingId(null);
    setIsRunningRetentionCleanup(false);
    setRetentionCleanupResult(null);
    setIsExportingAccountId(null);
    setIsDeletingAccountId(null);
    setIsUpdatingHomepageContent(false);
  }

  return {
    canBootstrapOwner,
    dashboard,
    dashboardError,
    isLoadingDashboard,
    toolRegistry,
    toolRegistryError,
    isLoadingToolRegistry,
    isUpdatingLeadId,
    isUpdatingBookingId,
    isUpdatingFollowUpId,
    isRunningRetentionCleanup,
    retentionCleanupResult,
    isExportingAccountId,
    isDeletingAccountId,
    isUpdatingSiteTheme,
    isUpdatingHomepageContent,
    refreshAdminState,
    bootstrapOwner,
    updateLeadStateRequest,
    updateBookingStateRequest,
    updateFollowUpStateRequest,
    runRetentionCleanupRequest,
    exportAccountRequest,
    deleteAccountRequest,
    undoSiteThemeChangeRequest: () => updateSiteThemeAction("undo"),
    resetSiteThemeSettingsRequest: () => updateSiteThemeAction("reset"),
    updateHomepageContentRequest,
    clearOwnerState,
  };
}