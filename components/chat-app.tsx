"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChatSidebar } from "@/components/chat-sidebar";
import { ChatMessageContent } from "@/components/chat-message-content";
import { OwnerDashboard } from "@/components/owner-dashboard";
import { VoiceRecorder } from "@/components/voice-recorder";
import {
  formatConversationTimestamp,
  type ConversationSummary,
  type CurrentUser,
  type HomepageContent,
  type SiteThemeSettings,
  starterPrompts,
} from "@/components/chat-app-shared";
import { defaultHomepageContent } from "@/core/publishing/domain/homepage-content";
import { buildThemeCssVariables, defaultSiteThemeSettings, renderHomepageHeadline } from "@/core/site-settings/domain/site-theme-settings";
import { useChatSession } from "@/hooks/use-chat-session";
import { useLeadBookingWorkflow } from "@/hooks/use-lead-booking-workflow";
import { useOwnerDashboard } from "@/hooks/use-owner-dashboard";
import { useUserFollowUps } from "@/hooks/use-user-follow-ups";

type ActivePanel = "workspace" | "operations" | null;

export function ChatApp() {
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authVerificationCode, setAuthVerificationCode] = useState("");
  const [authVerificationRequestedFor, setAuthVerificationRequestedFor] = useState<string | null>(null);
  const [authVerificationExpiresAt, setAuthVerificationExpiresAt] = useState<string | null>(null);
  const [authPreviewCode, setAuthPreviewCode] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [accountActionError, setAccountActionError] = useState<string | null>(null);
  const [accountActionMessage, setAccountActionMessage] = useState<string | null>(null);
  const [profileUsername, setProfileUsername] = useState("");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [isExportingAccount, setIsExportingAccount] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [siteThemeSettings, setSiteThemeSettings] = useState<SiteThemeSettings>(defaultSiteThemeSettings);
  const [homepageContent, setHomepageContent] = useState<HomepageContent>(defaultHomepageContent);

  function clearVerificationState() {
    setAuthVerificationCode("");
    setAuthVerificationRequestedFor(null);
    setAuthVerificationExpiresAt(null);
    setAuthPreviewCode(null);
  }

  function handleAuthEmailChange(value: string) {
    setAuthEmail(value);
    setAuthError(null);
    setAuthMessage(null);

    if (authVerificationRequestedFor && value.trim().toLowerCase() !== authVerificationRequestedFor) {
      clearVerificationState();
    }
  }

  function startGoogleSignIn() {
    window.location.assign("/api/auth/google");
  }

  function syncCurrentUser(user: CurrentUser | null) {
    setCurrentUser(user);
    setProfileUsername(user?.isAuthenticated ? user.username ?? "" : "");
  }

  async function refreshSitePresentation() {
    const [siteSettingsResponse, siteContentResponse] = await Promise.all([
      fetch("/api/site-settings", {
        method: "GET",
        cache: "no-store",
      }),
      fetch("/api/site-content", {
        method: "GET",
        cache: "no-store",
      }),
    ]);

    const settingsPayload = (await siteSettingsResponse.json()) as { settings?: SiteThemeSettings };
    const contentPayload = (await siteContentResponse.json()) as { homepageContent?: HomepageContent };
    setSiteThemeSettings(settingsPayload.settings ?? defaultSiteThemeSettings);
    setHomepageContent(contentPayload.homepageContent ?? defaultHomepageContent);
    document.title = (settingsPayload.settings ?? defaultSiteThemeSettings).chatbotName;
  }

  async function refreshConversations(nextActiveConversationId?: string | null) {
    const response = await fetch("/api/conversations", {
      method: "GET",
      cache: "no-store",
    });

    const payload = (await response.json()) as {
      currentUser?: CurrentUser;
      conversations?: ConversationSummary[];
    };

    syncCurrentUser(payload.currentUser ?? null);
    setConversations(payload.conversations ?? []);

    if (nextActiveConversationId && !(payload.conversations ?? []).some((item) => item.conversationId === nextActiveConversationId)) {
      setActiveConversationId(null);
    }
  }

  const {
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
    undoSiteThemeChangeRequest,
    resetSiteThemeSettingsRequest,
    updateHomepageContentRequest,
    clearOwnerState,
  } = useOwnerDashboard({ onCurrentUserChange: syncCurrentUser });

  const {
    messages,
    activeConversationId,
    input,
    isSending,
    isLoadingConversation,
    canSend,
    setInput,
    setMessages,
    setActiveConversationId,
    loadConversation,
    deleteConversation,
    updateConversation,
    startNewConversation,
    sendMessage,
    handleSubmit,
  } = useChatSession({ refreshConversations });

  const {
    followUps,
    followUpError,
    isLoadingFollowUps,
    isClosingFollowUpId,
    refreshUserFollowUps,
    closeFollowUp,
  } = useUserFollowUps();

  const {
    leadForm,
    leadError,
    leadSuccess,
    latestLead,
    isSubmittingLead,
    bookingForm,
    bookingError,
    bookingSuccess,
    latestBooking,
    isSubmittingBooking,
    setLeadForm,
    setBookingForm,
    submitLead,
    submitBookingIntakeRequest,
    deleteLatestLead,
    deleteLatestBooking,
  } = useLeadBookingWorkflow({
    activeConversationId,
    appendAssistantMessage: (content) => {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content,
        },
      ]);
    },
  });

  async function signIn() {
    if (!authEmail.trim() || isSubmittingAuth) {
      return;
    }

    setIsSubmittingAuth(true);
    setAuthError(null);
    setAuthMessage(null);
    setAccountActionError(null);
    setAccountActionMessage(null);

    try {
      const response = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: authEmail.trim() }),
      });

      const payload = (await response.json()) as {
        error?: string;
        email?: string;
        expiresAt?: string;
        previewCode?: string | null;
        message?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to request a verification code.");
      }

      setAuthVerificationRequestedFor(payload.email ?? authEmail.trim().toLowerCase());
      setAuthVerificationExpiresAt(payload.expiresAt ?? null);
      setAuthPreviewCode(payload.previewCode ?? null);
      setAuthMessage(payload.message ?? "Verification code requested.");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Unable to request a verification code.");
    } finally {
      setIsSubmittingAuth(false);
    }
  }

  async function verifySignInCode() {
    if (!authVerificationRequestedFor || !authVerificationCode.trim() || isSubmittingAuth) {
      return;
    }

    setIsSubmittingAuth(true);
    setAuthError(null);
    setAuthMessage(null);
    setAccountActionError(null);
    setAccountActionMessage(null);

    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: authVerificationRequestedFor, code: authVerificationCode.trim() }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to verify that code.");
      }

      clearVerificationState();
      setAuthEmail("");
      startNewConversation();
      await refreshConversations();
      await refreshAdminState();
      await refreshUserFollowUps(true);
      setActivePanel(null);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Unable to verify that code.");
    } finally {
      setIsSubmittingAuth(false);
    }
  }

  async function signOut() {
    if (isSubmittingAuth) {
      return;
    }

    setIsSubmittingAuth(true);
    setAuthError(null);
    setAuthMessage(null);
    setAccountActionError(null);

    try {
      await fetch("/api/auth/sign-out", {
        method: "POST",
      });

      startNewConversation();
      clearVerificationState();
      setAuthEmail("");
      setProfileError(null);
      setProfileMessage(null);
      await refreshConversations();
      clearOwnerState();
      await refreshUserFollowUps(false);
      setActivePanel(null);
    } finally {
      setIsSubmittingAuth(false);
    }
  }

  async function exportAccount() {
    if (!currentUser?.isAuthenticated || isExportingAccount || isDeletingAccount) {
      return;
    }

    setIsExportingAccount(true);
    setAccountActionError(null);
    setAccountActionMessage(null);

    try {
      const response = await fetch("/api/account/export", {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json()) as Record<string, unknown> & { error?: string; user?: { userId?: string } };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to export account data.");
      }

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `ai-chatbot-account-export-${payload.user?.userId ?? stamp}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setAccountActionMessage("Account export downloaded.");
    } catch (error) {
      setAccountActionError(error instanceof Error ? error.message : "Unable to export account data.");
    } finally {
      setIsExportingAccount(false);
    }
  }

  async function deleteAccount() {
    if (!currentUser?.isAuthenticated || isDeletingAccount || isSubmittingAuth) {
      return;
    }

    if (!window.confirm("Delete this account and all saved conversations, leads, bookings, and follow-up records? This cannot be undone.")) {
      return;
    }

    setIsDeletingAccount(true);
    setAccountActionError(null);
    setAccountActionMessage(null);

    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to delete account.");
      }

      startNewConversation();
      await refreshConversations();
      clearOwnerState();
      await refreshUserFollowUps(false);
      setActivePanel(null);
      setAccountActionMessage("Account deleted.");
    } catch (error) {
      setAccountActionError(error instanceof Error ? error.message : "Unable to delete account.");
    } finally {
      setIsDeletingAccount(false);
    }
  }

  async function updateProfile() {
    if (!currentUser?.isAuthenticated || isUpdatingProfile) {
      return;
    }

    setIsUpdatingProfile(true);
    setProfileError(null);
    setProfileMessage(null);

    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: profileUsername }),
      });
      const payload = (await response.json()) as { error?: string; currentUser?: CurrentUser };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update username.");
      }

      syncCurrentUser(payload.currentUser ?? currentUser);
      setProfileMessage("Username updated.");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Unable to update username.");
    } finally {
      setIsUpdatingProfile(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authErrorCode = params.get("authError");
    const authSuccessCode = params.get("authSuccess");

    if (!authErrorCode && !authSuccessCode) {
      return;
    }

    if (authErrorCode) {
      const errorMessages: Record<string, string> = {
        google_access_denied: "Google sign-in was cancelled before completion.",
        google_state_invalid: "Google sign-in could not be verified. Please try again.",
        google_not_configured: "Google sign-in is not configured for this environment.",
        google_sign_in_failed: "Google sign-in failed. Try again or use email verification instead.",
      };

      setAuthError(errorMessages[authErrorCode] ?? "Unable to complete Google sign-in.");
      setActivePanel("workspace");
    }

    if (authSuccessCode === "google") {
      setAuthMessage("Signed in with Google.");
    }

    params.delete("authError");
    params.delete("authSuccess");
    const nextQuery = params.toString();
    const nextUrl = nextQuery ? `${window.location.pathname}?${nextQuery}` : window.location.pathname;
    window.history.replaceState({}, "", nextUrl);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const [conversationResponse, siteSettingsResponse, siteContentResponse] = await Promise.all([
          fetch("/api/conversations", {
            method: "GET",
            cache: "no-store",
          }),
          fetch("/api/site-settings", {
            method: "GET",
            cache: "no-store",
          }),
          fetch("/api/site-content", {
            method: "GET",
            cache: "no-store",
          }),
        ]);

        const payload = (await conversationResponse.json()) as {
          currentUser?: CurrentUser;
          conversations?: ConversationSummary[];
        };
        const settingsPayload = (await siteSettingsResponse.json()) as { settings?: SiteThemeSettings };
        const siteContentPayload = (await siteContentResponse.json()) as { homepageContent?: HomepageContent };

        if (!isMounted) {
          return;
        }

        syncCurrentUser(payload.currentUser ?? null);
        setConversations(payload.conversations ?? []);
        setSiteThemeSettings(settingsPayload.settings ?? defaultSiteThemeSettings);
        setHomepageContent(siteContentPayload.homepageContent ?? defaultHomepageContent);
        document.title = (settingsPayload.settings ?? defaultSiteThemeSettings).chatbotName;
        await refreshAdminState();
        await refreshUserFollowUps(Boolean(payload.currentUser?.isAuthenticated));

        if (!payload.currentUser?.isAuthenticated) {
          setActivePanel("workspace");
        }
      } finally {
        if (isMounted) {
          setIsLoadingHistory(false);
        }
      }
    }

    void bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  const quickPrompts = (homepageContent.quickPrompts.length > 0 ? homepageContent.quickPrompts : starterPrompts).slice(0, 4);
  const isWorkspacePanelOpen = activePanel === "workspace";
  const isOperationsPanelOpen = activePanel === "operations";
  const hasUserMessages = messages.some((entry) => entry.role === "user");
  const showLaunchLayout = !hasUserMessages;
  const emailLocalPart = currentUser?.email?.split("@")[0] ?? null;
  const personalizedNameSource = currentUser?.username ?? emailLocalPart;
  const personalizedName = personalizedNameSource
    ? personalizedNameSource
        .split(/[._-]+/)
        .filter(Boolean)
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join(" ")
    : null;
  const genericLaunchPrompts = homepageContent.promptCards;
  const recentConversationPrompts = conversations.slice(0, 2).map((conversation, index) => {
    const trimmedTitle = conversation.title.length > 60 ? `${conversation.title.slice(0, 57)}...` : conversation.title;

    return {
      label: index === 0 ? "Continue recent thread" : "Pick up another thread",
      title: trimmedTitle,
      body: `Last active ${formatConversationTimestamp(conversation.updatedAt)}. Re-enter the topic and move it toward a next step.`,
      prompt: `Let's continue the conversation about "${conversation.title}". Summarize where we likely left off, ask for anything missing, and help me decide the next best step.`,
    };
  });
  const launchPrompts = [...recentConversationPrompts, ...genericLaunchPrompts].slice(0, 3);
  const hasRecentConversations = recentConversationPrompts.length > 0;
  const themeStyle = buildThemeCssVariables(siteThemeSettings) as CSSProperties;

  function openWorkspacePanel() {
    setActivePanel("workspace");
  }

  function openOperationsPanel() {
    setActivePanel("operations");
  }

  function closePanel() {
    setActivePanel(null);
  }

  function handleMessagesScroll() {
    const container = messagesContainerRef.current;

    if (!container) {
      return;
    }

    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom <= 120;
  }

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container || !shouldAutoScrollRef.current) {
      return;
    }

    container.scrollTop = container.scrollHeight;
  }, [messages]);

  useEffect(() => {
    shouldAutoScrollRef.current = true;
  }, [activeConversationId]);

  return (
    <main className="focus-shell" style={themeStyle}>
      <section className={`focus-frame ${activePanel ? "with-drawer" : ""}`}>
        <div className={`chat-stage ${hasUserMessages ? "conversation-live" : ""}`}>
          <header className="focus-header">
            <div className="focus-header-copy">
              <span className="focus-kicker">{siteThemeSettings.chatbotName}</span>
              <strong>
                {showLaunchLayout
                  ? renderHomepageHeadline(siteThemeSettings.homepageHeadline, personalizedName)
                  : "Ask directly. The chat is the product surface."}
              </strong>
              <span className="focus-subtitle">
                {activeConversationId
                  ? "Stay in the thread. Open the workspace only when you need account, history, or operations."
                  : siteThemeSettings.homepageSubtitle}
              </span>
            </div>
            <div className="focus-toolbar">
              <button type="button" className="workspace-toggle" onClick={openWorkspacePanel}>
                Workspace
              </button>
              {!currentUser?.isAuthenticated ? (
                <button type="button" className="workspace-toggle" onClick={openWorkspacePanel}>
                  Sign in
                </button>
              ) : null}
              {currentUser?.role === "owner_admin" ? (
                <button type="button" className="workspace-toggle" onClick={openOperationsPanel}>
                  Operations
                </button>
              ) : null}
              {activeConversationId ? <div className="conversation-chip">Active chat</div> : null}
              <div className="tool-chip">Tools ready</div>
            </div>
          </header>

          {showLaunchLayout ? (
            <section className="launch-shell" aria-label="Chat launch">
              <div className="launch-prompt-block">
                <div className="launch-prompt-intro">
                  <span className="launch-prompt-kicker">{homepageContent.introKicker}</span>
                  <strong>
                    {hasRecentConversations
                      ? homepageContent.introTitleWithHistory
                      : homepageContent.introTitleWithoutHistory}
                  </strong>
                </div>
                <div className="launch-prompt-grid" aria-label="Starter prompts">
                  {launchPrompts.map((prompt) => (
                    <button
                      key={`${prompt.label}-${prompt.title}`}
                      type="button"
                      className="launch-prompt-card"
                      onClick={() => void sendMessage(prompt.prompt)}
                    >
                      <span className="launch-prompt-card-label">{prompt.label}</span>
                      <strong>{prompt.title}</strong>
                      <span>{prompt.body}</span>
                    </button>
                  ))}
                </div>
              </div>

              {!currentUser?.isAuthenticated ? (
                <div className="launch-anon-note" aria-label="Anonymous chat note">
                  <div className="launch-anon-copy">
                    <span className="launch-prompt-kicker">{homepageContent.anonymousNoteKicker}</span>
                    <strong>{homepageContent.anonymousNoteTitle}</strong>
                  </div>
                  <button type="button" className="launch-anon-action" onClick={openWorkspacePanel}>
                    {homepageContent.anonymousNoteCtaLabel}
                  </button>
                </div>
              ) : null}
            </section>
          ) : (
            <div className="quick-prompt-strip" aria-label="Quick prompts">
              {quickPrompts.map((prompt) => (
                <button key={prompt} type="button" className="quick-prompt" onClick={() => void sendMessage(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {showLaunchLayout ? null : (
            <div ref={messagesContainerRef} className="messages" onScroll={handleMessagesScroll}>
              {messages.map((message) => (
                <article key={message.id} className={`message ${message.role}`}>
                  <span className="label">{message.role === "user" ? "You" : "Assistant"}</span>
                  <ChatMessageContent content={message.content} role={message.role} />
                </article>
              ))}
            </div>
          )}

          <div className={`composer ${showLaunchLayout ? "launch-composer" : ""}`}>
            <form onSubmit={handleSubmit}>
              <div className="composer-header">
                <div>
                  <strong>{showLaunchLayout ? homepageContent.composerTitle : "Ask a direct question"}</strong>
                  <span>
                    {showLaunchLayout
                      ? homepageContent.composerSubtitle
                      : "Services, timing, pricing, lead qualification, and next-step requests all start here."}
                  </span>
                </div>
                <VoiceRecorder
                  mode="chat"
                  disabled={isSending}
                  onTranscriptReady={(transcript) => {
                    setInput((current) => (current.trim() ? `${current.trim()} ${transcript}` : transcript));
                  }}
                />
              </div>
              <div className="composer-body">
                <div className="composer-input-stack">
                  <textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();

                        if (canSend) {
                          void sendMessage();
                        }
                      }
                    }}
                    placeholder={
                      showLaunchLayout
                        ? homepageContent.composerPlaceholder
                        : "Describe your problem, ask about services, pricing, next steps, or start with a direct question."
                    }
                  />
                  <div className="composer-hint">
                    {showLaunchLayout
                      ? currentUser?.isAuthenticated
                        ? "Pick up where you left off, or start a fresh thread."
                        : "Ask anonymously now. If the thread becomes useful, you can sign in later to save it."
                      : activeConversationId
                      ? "Replies stay attached to the active conversation. Press Enter to send, Shift+Enter for a new line."
                      : currentUser?.isAuthenticated
                        ? "Signed-in chats save automatically. Press Enter to send, Shift+Enter for a new line."
                        : "Anonymous chat works immediately. Sign in only if you want saved history. Press Enter to send, Shift+Enter for a new line."}
                  </div>
                </div>
                <div className="composer-actions">
                  <button type="submit" disabled={!canSend}>
                    {isSending ? "Sending..." : "Send message"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {activePanel ? <button type="button" className="workspace-backdrop" aria-label="Close panel" onClick={closePanel} /> : null}

        {activePanel ? (
          <aside className="utility-drawer">
            <div className="drawer-header">
              <div className="drawer-title">
                <strong>{isOperationsPanelOpen ? "Operations" : "Workspace"}</strong>
                <span>
                  {isOperationsPanelOpen
                    ? "Owner-only operational review and workflow control."
                    : "History, sign-in, qualification, booking, and prompt tools."}
                </span>
              </div>
              <button type="button" className="drawer-close" onClick={closePanel}>
                Close
              </button>
            </div>

            {isWorkspacePanelOpen ? (
              <ChatSidebar
                currentUser={currentUser}
                activeConversationId={activeConversationId}
                conversations={conversations}
                canBootstrapOwner={canBootstrapOwner}
                dashboardError={dashboardError}
                isSubmittingAuth={isSubmittingAuth}
                isExportingAccount={isExportingAccount}
                isDeletingAccount={isDeletingAccount}
                isUpdatingProfile={isUpdatingProfile}
                authEmail={authEmail}
                authVerificationCode={authVerificationCode}
                authVerificationRequestedFor={authVerificationRequestedFor}
                authVerificationExpiresAt={authVerificationExpiresAt}
                authPreviewCode={authPreviewCode}
                authError={authError}
                authMessage={authMessage}
                accountActionError={accountActionError}
                accountActionMessage={accountActionMessage}
                profileUsername={profileUsername}
                profileError={profileError}
                profileMessage={profileMessage}
                isLoadingHistory={isLoadingHistory}
                isLoadingConversation={isLoadingConversation}
                leadForm={leadForm}
                leadError={leadError}
                leadSuccess={leadSuccess}
                isSubmittingLead={isSubmittingLead}
                latestLead={latestLead}
                latestBooking={latestBooking}
                userFollowUps={followUps}
                followUpError={followUpError}
                isLoadingFollowUps={isLoadingFollowUps}
                isClosingFollowUpId={isClosingFollowUpId}
                bookingForm={bookingForm}
                bookingError={bookingError}
                bookingSuccess={bookingSuccess}
                isSubmittingBooking={isSubmittingBooking}
                onAuthEmailChange={handleAuthEmailChange}
                onAuthVerificationCodeChange={setAuthVerificationCode}
                onStartNewConversation={startNewConversation}
                onSignIn={signIn}
                onVerifySignInCode={verifySignInCode}
                onStartGoogleSignIn={startGoogleSignIn}
                onSignOut={signOut}
                onExportAccount={exportAccount}
                onDeleteAccount={deleteAccount}
                onProfileUsernameChange={setProfileUsername}
                onUpdateProfile={updateProfile}
                onLoadConversation={loadConversation}
                onDeleteConversation={deleteConversation}
                onRenameConversation={(conversationId, title) => updateConversation(conversationId, { title })}
                onToggleArchiveConversation={(conversationId, status) => updateConversation(conversationId, { status })}
                onBootstrapOwner={() => bootstrapOwner(() => refreshConversations())}
                onLeadFormChange={setLeadForm}
                onSubmitLead={async () => {
                  await submitLead();
                  await refreshUserFollowUps(Boolean(currentUser?.isAuthenticated));
                }}
                onDeleteLatestLead={async () => {
                  await deleteLatestLead();
                  await refreshUserFollowUps(Boolean(currentUser?.isAuthenticated));
                }}
                onBookingFormChange={setBookingForm}
                onSubmitBooking={async () => {
                  await submitBookingIntakeRequest();
                  await refreshUserFollowUps(Boolean(currentUser?.isAuthenticated));
                }}
                onDeleteLatestBooking={async () => {
                  await deleteLatestBooking();
                  await refreshUserFollowUps(Boolean(currentUser?.isAuthenticated));
                }}
                onCloseFollowUp={closeFollowUp}
                onSendPrompt={sendMessage}
              />
            ) : currentUser?.role === "owner_admin" ? (
              <OwnerDashboard
                dashboard={dashboard}
                isLoadingDashboard={isLoadingDashboard}
                toolRegistry={toolRegistry}
                toolRegistryError={toolRegistryError}
                isLoadingToolRegistry={isLoadingToolRegistry}
                isUpdatingLeadId={isUpdatingLeadId}
                isUpdatingBookingId={isUpdatingBookingId}
                isUpdatingFollowUpId={isUpdatingFollowUpId}
                isRunningRetentionCleanup={isRunningRetentionCleanup}
                retentionCleanupResult={retentionCleanupResult}
                isExportingAccountId={isExportingAccountId}
                isDeletingAccountId={isDeletingAccountId}
                isUpdatingSiteTheme={isUpdatingSiteTheme}
                isUpdatingHomepageContent={isUpdatingHomepageContent}
                dashboardError={dashboardError}
                onUpdateLeadState={updateLeadStateRequest}
                onUpdateBookingState={updateBookingStateRequest}
                onUpdateFollowUpState={updateFollowUpStateRequest}
                onRunRetentionCleanup={runRetentionCleanupRequest}
                onExportAccount={exportAccountRequest}
                onDeleteAccount={deleteAccountRequest}
                onRefreshDashboard={async () => {
                  await refreshAdminState();
                  await refreshSitePresentation();
                }}
                onUndoSiteThemeChange={async () => {
                  await undoSiteThemeChangeRequest();
                  await refreshSitePresentation();
                }}
                onResetSiteThemeSettings={async () => {
                  await resetSiteThemeSettingsRequest();
                  await refreshSitePresentation();
                }}
                onSaveHomepageContent={async (nextHomepageContent) => {
                  await updateHomepageContentRequest(nextHomepageContent);
                  await refreshSitePresentation();
                }}
              />
            ) : (
              <div className="owner-empty-panel">Owner/admin access is required for operations.</div>
            )}
          </aside>
        ) : null}
      </section>
    </main>
  );
}