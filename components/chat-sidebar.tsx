import { useState } from "react";

import type {
  BookingFormState,
  BookingPreferredNextStep,
  BookingResult,
  BookingRequestedService,
  ConversationSummary,
  CurrentUser,
  LeadFormState,
  LeadResult,
  LeadServiceCategory,
  LeadUrgency,
  UserFollowUp,
} from "@/components/chat-app-shared";
import { formatConversationTimestamp, formatFollowUpState, starterPrompts } from "@/components/chat-app-shared";
import { getTrustDisclosureLines } from "@/core/trust/domain/trust-disclosure";

type ChatSidebarProps = {
  currentUser: CurrentUser | null;
  activeConversationId: string | null;
  conversations: ConversationSummary[];
  canBootstrapOwner: boolean;
  dashboardError: string | null;
  isSubmittingAuth: boolean;
  isExportingAccount: boolean;
  isDeletingAccount: boolean;
  isUpdatingProfile: boolean;
  authEmail: string;
  authVerificationCode: string;
  authVerificationRequestedFor: string | null;
  authVerificationExpiresAt: string | null;
  authPreviewCode: string | null;
  authError: string | null;
  authMessage: string | null;
  accountActionError: string | null;
  accountActionMessage: string | null;
  profileUsername: string;
  profileError: string | null;
  profileMessage: string | null;
  isLoadingHistory: boolean;
  isLoadingConversation: boolean;
  leadForm: LeadFormState;
  leadError: string | null;
  leadSuccess: string | null;
  isSubmittingLead: boolean;
  latestLead: LeadResult | null;
  latestBooking: BookingResult | null;
  userFollowUps: UserFollowUp[];
  followUpError: string | null;
  isLoadingFollowUps: boolean;
  isClosingFollowUpId: string | null;
  bookingForm: BookingFormState;
  bookingError: string | null;
  bookingSuccess: string | null;
  isSubmittingBooking: boolean;
  onAuthEmailChange: (value: string) => void;
  onAuthVerificationCodeChange: (value: string) => void;
  onStartNewConversation: () => void;
  onSignIn: () => void | Promise<void>;
  onVerifySignInCode: () => void | Promise<void>;
  onStartGoogleSignIn: () => void;
  onSignOut: () => void | Promise<void>;
  onExportAccount: () => void | Promise<void>;
  onDeleteAccount: () => void | Promise<void>;
  onProfileUsernameChange: (value: string) => void;
  onUpdateProfile: () => void | Promise<void>;
  onLoadConversation: (conversationId: string) => void | Promise<void>;
  onDeleteConversation: (conversationId: string) => void | Promise<void>;
  onRenameConversation: (conversationId: string, title: string) => void | Promise<void>;
  onToggleArchiveConversation: (conversationId: string, status: "active" | "archived") => void | Promise<void>;
  onBootstrapOwner: () => void | Promise<void>;
  onLeadFormChange: (updater: (current: LeadFormState) => LeadFormState) => void;
  onSubmitLead: () => void | Promise<void>;
  onDeleteLatestLead: () => void | Promise<void>;
  onBookingFormChange: (updater: (current: BookingFormState) => BookingFormState) => void;
  onSubmitBooking: () => void | Promise<void>;
  onDeleteLatestBooking: () => void | Promise<void>;
  onCloseFollowUp: (followUpId: string) => void | Promise<void>;
  onSendPrompt: (prompt: string) => void | Promise<void>;
};

export function ChatSidebar({
  currentUser,
  activeConversationId,
  conversations,
  canBootstrapOwner,
  dashboardError,
  isSubmittingAuth,
  isExportingAccount,
  isDeletingAccount,
  isUpdatingProfile,
  authEmail,
  authVerificationCode,
  authVerificationRequestedFor,
  authVerificationExpiresAt,
  authPreviewCode,
  authError,
  authMessage,
  accountActionError,
  accountActionMessage,
  profileUsername,
  profileError,
  profileMessage,
  isLoadingHistory,
  isLoadingConversation,
  leadForm,
  leadError,
  leadSuccess,
  isSubmittingLead,
  latestLead,
  latestBooking,
  userFollowUps,
  followUpError,
  isLoadingFollowUps,
  isClosingFollowUpId,
  bookingForm,
  bookingError,
  bookingSuccess,
  isSubmittingBooking,
  onAuthEmailChange,
  onAuthVerificationCodeChange,
  onStartNewConversation,
  onSignIn,
  onVerifySignInCode,
  onStartGoogleSignIn,
  onSignOut,
  onExportAccount,
  onDeleteAccount,
  onProfileUsernameChange,
  onUpdateProfile,
  onLoadConversation,
  onDeleteConversation,
  onRenameConversation,
  onToggleArchiveConversation,
  onBootstrapOwner,
  onLeadFormChange,
  onSubmitLead,
  onDeleteLatestLead,
  onBookingFormChange,
  onSubmitBooking,
  onDeleteLatestBooking,
  onCloseFollowUp,
  onSendPrompt,
}: ChatSidebarProps) {
  const [openSections, setOpenSections] = useState({
    qualification: false,
    booking: false,
    prompts: false,
  });
  const [openConversationMenuId, setOpenConversationMenuId] = useState<string | null>(null);

  const trustDisclosureLines = getTrustDisclosureLines(Boolean(currentUser?.isAuthenticated));

  function toggleSection(section: keyof typeof openSections) {
    setOpenSections((current) => ({
      ...current,
      [section]: !current[section],
    }));
  }

  function toggleConversationMenu(conversationId: string) {
    setOpenConversationMenuId((current) => (current === conversationId ? null : conversationId));
  }

  return (
    <aside className="chat-side">
      <div className="sidebar-block drawer-intro-block">
        <span className="drawer-eyebrow">Workspace tools</span>
        <p>Use this panel for account state, saved work, follow-ups, and operational details. The chat stays primary.</p>
      </div>

      <section className="sidebar-static-card">
        <div className="sidebar-section-static-header">
          <span>
            <strong>Account and history</strong>
            <small>{currentUser?.isAuthenticated ? "Saved chats and account controls" : "Sign in only if you want history"}</small>
          </span>
        </div>

        <div className="sidebar-section-static-body">
          {currentUser?.isAuthenticated ? (
            <>
              <div className="sidebar-status-grid">
                <div className="sidebar-status-card">
                  <span className="sidebar-status-label">Account</span>
                  <strong>{currentUser.username ?? currentUser.email ?? currentUser.userId}</strong>
                  <small>{currentUser.email ?? "Saved chats and form submissions stay attached to this account."}</small>
                </div>
                <div className="sidebar-status-card">
                  <span className="sidebar-status-label">Saved history</span>
                  <strong>{conversations.length}</strong>
                  <small>{conversations.length === 1 ? "conversation available" : "conversations available"}</small>
                </div>
              </div>

              <div className="sidebar-subsection">
                <div className="sidebar-subsection-header">
                  <strong>Profile</strong>
                  <span>Choose the username the workspace and assistant use when addressing you.</span>
                </div>
                <div className="auth-panel compact-auth-panel">
                  <label className="auth-label" htmlFor="profile-username">
                    Username
                  </label>
                  <input
                    id="profile-username"
                    type="text"
                    value={profileUsername}
                    onChange={(event) => onProfileUsernameChange(event.target.value)}
                    placeholder="Your preferred name"
                  />
                  {profileError ? <div className="auth-error">{profileError}</div> : null}
                  {profileMessage ? <div className="lead-success">{profileMessage}</div> : null}
                  <button type="button" className="secondary-button" disabled={isUpdatingProfile} onClick={() => void onUpdateProfile()}>
                    {isUpdatingProfile ? "Saving..." : "Save username"}
                  </button>
                </div>
              </div>

              <div className="sidebar-subsection">
                <div className="sidebar-subsection-header">
                  <strong>Account actions</strong>
                  <span>Backup or leave the signed-in workspace. Destructive actions stay separate.</span>
                </div>
                <div className="sidebar-action-grid">
                  <button type="button" className="secondary-button" disabled={isExportingAccount || isDeletingAccount} onClick={() => void onExportAccount()}>
                    {isExportingAccount ? "Preparing export..." : "Export my data"}
                  </button>
                  <button type="button" className="secondary-button" disabled={isSubmittingAuth || isDeletingAccount} onClick={() => void onSignOut()}>
                    {isSubmittingAuth ? "Working..." : "Sign out"}
                  </button>
                </div>
                <button type="button" className="danger-button" disabled={isDeletingAccount || isSubmittingAuth} onClick={() => void onDeleteAccount()}>
                  {isDeletingAccount ? "Deleting account..." : "Delete account"}
                </button>
              </div>
            </>
          ) : (
            <div className="sidebar-subsection">
              <div className="auth-entry-card">
                <div className="auth-entry-header">
                  <strong>Log in or sign up</strong>
                  <span>Save chats, follow-ups, and the username the workspace uses for you.</span>
                </div>

                {!authVerificationRequestedFor ? (
                  <div className="auth-provider-list" aria-label="Alternative sign-in methods">
                    <button
                      type="button"
                      className="auth-provider-button google-auth-button"
                      disabled={isSubmittingAuth}
                      onClick={onStartGoogleSignIn}
                    >
                      <span>Continue with Google</span>
                      <small>Fastest setup</small>
                    </button>
                  </div>
                ) : null}

                {!authVerificationRequestedFor ? (
                  <div className="auth-divider" aria-hidden="true">
                    <span>or</span>
                  </div>
                ) : null}

                <div className="auth-entry-form">
                  <label className="auth-label" htmlFor="auth-email">
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={authEmail}
                    onChange={(event) => onAuthEmailChange(event.target.value)}
                    placeholder="you@company.com"
                  />

                  {authVerificationRequestedFor ? (
                    <div className="auth-step-note">
                      <strong>Check your inbox</strong>
                      <span>
                        Code requested for {authVerificationRequestedFor}
                        {authVerificationExpiresAt ? ` · Expires ${formatConversationTimestamp(authVerificationExpiresAt)}` : ""}
                      </span>
                    </div>
                  ) : null}

                  {authError ? <div className="auth-error auth-entry-feedback">{authError}</div> : null}
                  {authMessage ? <div className="lead-success auth-entry-feedback">{authMessage}</div> : null}

                  {authVerificationRequestedFor ? (
                    <>
                      <label className="auth-label" htmlFor="auth-code">
                        Verification code
                      </label>
                      <input
                        id="auth-code"
                        type="text"
                        inputMode="numeric"
                        value={authVerificationCode}
                        onChange={(event) => onAuthVerificationCodeChange(event.target.value)}
                        placeholder="6-digit code"
                      />
                      {authPreviewCode ? <div className="auth-dev-note">Development preview code: {authPreviewCode}</div> : null}
                      <button type="button" className="auth-primary-button" disabled={isSubmittingAuth} onClick={() => void onVerifySignInCode()}>
                        {isSubmittingAuth ? "Verifying..." : "Verify and sign in"}
                      </button>
                    </>
                  ) : (
                      <button type="button" className="auth-primary-button" disabled={isSubmittingAuth} onClick={() => void onSignIn()}>
                      {isSubmittingAuth ? "Sending code..." : "Continue"}
                    </button>
                  )}

                  {authVerificationRequestedFor ? (
                      <button type="button" className="auth-secondary-link" disabled={isSubmittingAuth} onClick={() => void onSignIn()}>
                      {isSubmittingAuth ? "Sending code..." : "Resend code"}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          )}

            {accountActionError ? <div className="auth-error">{accountActionError}</div> : null}
            {accountActionMessage ? <div className="lead-success">{accountActionMessage}</div> : null}

          <div className="sidebar-subsection">
            <div className="sidebar-header sidebar-history-header">
              <div>
                <h2>Saved conversations</h2>
                <p>
                  {currentUser?.isAuthenticated
                    ? "Reopen a thread or start a fresh one without leaving the chat surface."
                    : "Conversation history appears here after you verify your email and save chats."}
                </p>
              </div>
              {currentUser?.isAuthenticated ? (
                <button type="button" className="secondary-button" onClick={onStartNewConversation}>
                  New chat
                </button>
              ) : null}
            </div>

            <div className="conversation-list" aria-busy={isLoadingHistory || isLoadingConversation}>
              {isLoadingHistory ? (
                <div className="sidebar-empty">Loading conversation history...</div>
              ) : !currentUser?.isAuthenticated ? (
                <div className="sidebar-empty">Conversation history appears here after you sign in.</div>
              ) : conversations.length === 0 ? (
                <div className="sidebar-empty">No saved chats yet. Start with one of the prompts or ask a direct question in chat.</div>
              ) : (
                conversations.map((conversation) => (
                  <div
                    key={conversation.conversationId}
                    className={`conversation-item ${conversation.conversationId === activeConversationId ? "active" : ""}`}
                  >
                    <div className="conversation-row">
                      <button
                        type="button"
                        className="conversation-open"
                        onClick={() => void onLoadConversation(conversation.conversationId)}
                      >
                        <strong>{conversation.title}</strong>
                        <span>{formatConversationTimestamp(conversation.updatedAt)}</span>
                      </button>
                      <div className="conversation-menu-wrap">
                        <button
                          type="button"
                          className="conversation-menu-button"
                          onClick={() => toggleConversationMenu(conversation.conversationId)}
                          aria-expanded={openConversationMenuId === conversation.conversationId}
                          aria-label={`Open actions for ${conversation.title}`}
                        >
                          Actions
                        </button>

                        {openConversationMenuId === conversation.conversationId ? (
                          <div className="conversation-menu">
                            <button
                              type="button"
                              className="conversation-menu-item"
                              onClick={() => {
                                setOpenConversationMenuId(null);
                                const nextTitle = window.prompt("Rename conversation", conversation.title)?.trim();

                                if (nextTitle && nextTitle !== conversation.title) {
                                  void onRenameConversation(conversation.conversationId, nextTitle);
                                }
                              }}
                            >
                              Rename
                            </button>
                            <button
                              type="button"
                              className="conversation-menu-item"
                              onClick={() => {
                                setOpenConversationMenuId(null);
                                void onToggleArchiveConversation(
                                  conversation.conversationId,
                                  conversation.status === "archived" ? "active" : "archived",
                                );
                              }}
                            >
                              {conversation.status === "archived" ? "Restore" : "Archive"}
                            </button>
                            <button
                              type="button"
                              className="conversation-menu-item danger"
                              onClick={() => {
                                setOpenConversationMenuId(null);
                                void onDeleteConversation(conversation.conversationId);
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {currentUser?.isAuthenticated ? (
        <section className="sidebar-static-card">
          <div className="sidebar-section-static-header">
            <span>
              <strong>My follow-up status</strong>
              <small>Your saved lead and booking follow-up records</small>
            </span>
          </div>

          <div className="sidebar-section-static-body">
              {followUpError ? <div className="auth-error">{followUpError}</div> : null}
              <div className="conversation-list" aria-busy={isLoadingFollowUps}>
                {isLoadingFollowUps ? (
                  <div className="sidebar-empty">Loading your follow-up records...</div>
                ) : userFollowUps.length === 0 ? (
                  <div className="sidebar-empty">No follow-up records yet.</div>
                ) : (
                  userFollowUps.map((followUp) => (
                    <div key={followUp.followUpId} className="conversation-item">
                      <div className="conversation-open">
                        <strong>{followUp.label}</strong>
                        <span>{formatFollowUpState(followUp.state)} · {formatConversationTimestamp(followUp.updatedAt)}</span>
                      </div>
                      {followUp.state !== "closed" ? (
                        <button
                          type="button"
                          className="conversation-delete"
                          disabled={isClosingFollowUpId === followUp.followUpId}
                          onClick={() => void onCloseFollowUp(followUp.followUpId)}
                        >
                          {isClosingFollowUpId === followUp.followUpId ? "Closing..." : "Close"}
                        </button>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </div>
        </section>
      ) : null}

      {currentUser?.isAuthenticated ? (
        <section className="sidebar-static-card">
          <div className="sidebar-section-static-header">
            <span>
              <strong>Owner access</strong>
              <small>Claim or confirm admin control for this deployment</small>
            </span>
          </div>

          <div className="sidebar-section-static-body">
              <p>Claim admin access for this deployment once, then review leads and booking requests from the dashboard.</p>
              <div className="auth-panel">
                {currentUser.role === "owner_admin" ? (
                  <div className="lead-success">You are the current owner/admin for this deployment.</div>
                ) : canBootstrapOwner ? (
                  <button type="button" className="secondary-button" onClick={() => void onBootstrapOwner()}>
                    Claim owner access
                  </button>
                ) : (
                  <div className="sidebar-empty">Owner access has already been claimed for this deployment.</div>
                )}
                {dashboardError ? <div className="auth-error">{dashboardError}</div> : null}
              </div>
            </div>
        </section>
      ) : null}

      <section className="sidebar-static-card">
        <button type="button" className="sidebar-section-toggle" onClick={() => toggleSection("qualification")}>
          <span>
            <strong>Qualify your project</strong>
            <small>Capture business context and save a structured lead</small>
          </span>
          <span className="sidebar-section-indicator">{openSections.qualification ? "Hide" : "Show"}</span>
        </button>

        {openSections.qualification ? (
          <div className="sidebar-section-body">
            <p>Share the business context behind your need and turn this conversation into a structured lead.</p>
            <div className="lead-panel">
              <label className="auth-label" htmlFor="lead-organization-context">
                Organization or team context
              </label>
              <input
                id="lead-organization-context"
                type="text"
                value={leadForm.organizationContext}
                onChange={(event) => onLeadFormChange((current) => ({ ...current, organizationContext: event.target.value }))}
                placeholder="Product team at a B2B SaaS company"
              />
              <label className="auth-label" htmlFor="lead-problem-statement">
                Problem to solve
              </label>
              <textarea
                id="lead-problem-statement"
                value={leadForm.problemStatement}
                onChange={(event) => onLeadFormChange((current) => ({ ...current, problemStatement: event.target.value }))}
                placeholder="The team is struggling with prioritization and discovery."
              />
              <label className="auth-label" htmlFor="lead-desired-outcome">
                Desired outcome
              </label>
              <textarea
                id="lead-desired-outcome"
                value={leadForm.desiredOutcome}
                onChange={(event) => onLeadFormChange((current) => ({ ...current, desiredOutcome: event.target.value }))}
                placeholder="A clearer roadmap process and stronger decision-making."
              />
              <div className="lead-grid">
                <div>
                  <label className="auth-label" htmlFor="lead-service-category">
                    Support area
                  </label>
                  <select
                    id="lead-service-category"
                    value={leadForm.serviceCategory}
                    onChange={(event) =>
                      onLeadFormChange((current) => ({
                        ...current,
                        serviceCategory: event.target.value as LeadServiceCategory,
                      }))
                    }
                  >
                    <option value="training">Training</option>
                    <option value="strategy">Strategic advice</option>
                    <option value="development">Development support</option>
                  </select>
                </div>
                <div>
                  <label className="auth-label" htmlFor="lead-urgency">
                    Urgency
                  </label>
                  <select
                    id="lead-urgency"
                    value={leadForm.urgency}
                    onChange={(event) =>
                      onLeadFormChange((current) => ({
                        ...current,
                        urgency: event.target.value as LeadUrgency,
                      }))
                    }
                  >
                    <option value="exploring">Exploring</option>
                    <option value="this_quarter">This quarter</option>
                    <option value="this_month">This month</option>
                    <option value="asap">ASAP</option>
                  </select>
                </div>
              </div>
              {leadError ? <div className="auth-error">{leadError}</div> : null}
              {leadSuccess ? <div className="lead-success">{leadSuccess}</div> : null}
              <div className="dashboard-actions">
                <button type="button" className="secondary-button" onClick={() => void onSubmitLead()}>
                  {isSubmittingLead ? "Saving..." : "Save qualification"}
                </button>
                {currentUser?.isAuthenticated && latestLead ? (
                  <button type="button" className="secondary-button" onClick={() => void onDeleteLatestLead()}>
                    {isSubmittingLead ? "Working..." : "Delete saved qualification"}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="sidebar-block sidebar-section-card">
        <button type="button" className="sidebar-section-toggle" onClick={() => toggleSection("booking")}>
          <span>
            <strong>Request next step</strong>
            <small>Turn discovery into a concrete follow-up request</small>
          </span>
          <span className="sidebar-section-indicator">{openSections.booking ? "Hide" : "Show"}</span>
        </button>

        {openSections.booking ? (
          <div className="sidebar-section-body">
            <p>Move from discovery into a concrete follow-up request. If you already qualified your project, the service field is prefilled.</p>
            <div className="lead-panel">
              <label className="auth-label" htmlFor="booking-contact-name">
                Contact name
              </label>
              <input
                id="booking-contact-name"
                type="text"
                value={bookingForm.contactName}
                onChange={(event) => onBookingFormChange((current) => ({ ...current, contactName: event.target.value }))}
                placeholder="Jordan Smith"
              />
              <label className="auth-label" htmlFor="booking-contact-email">
                Contact email
              </label>
              <input
                id="booking-contact-email"
                type="email"
                value={bookingForm.contactEmail}
                onChange={(event) => onBookingFormChange((current) => ({ ...current, contactEmail: event.target.value }))}
                placeholder="jordan@company.com"
              />
              <div className="lead-grid">
                <div>
                  <label className="auth-label" htmlFor="booking-requested-service">
                    Requested service
                  </label>
                  <select
                    id="booking-requested-service"
                    value={bookingForm.requestedService}
                    onChange={(event) =>
                      onBookingFormChange((current) => ({
                        ...current,
                        requestedService: event.target.value as BookingRequestedService,
                      }))
                    }
                  >
                    <option value="training">Training</option>
                    <option value="strategy">Strategic advice</option>
                    <option value="development">Development support</option>
                  </select>
                </div>
                <div>
                  <label className="auth-label" htmlFor="booking-next-step">
                    Preferred next step
                  </label>
                  <select
                    id="booking-next-step"
                    value={bookingForm.preferredNextStep}
                    onChange={(event) =>
                      onBookingFormChange((current) => ({
                        ...current,
                        preferredNextStep: event.target.value as BookingPreferredNextStep,
                      }))
                    }
                  >
                    <option value="consultation_call">Consultation call</option>
                    <option value="project_discussion">Project discussion</option>
                    <option value="training_follow_up">Training follow-up</option>
                    <option value="email_follow_up">Email follow-up</option>
                  </select>
                </div>
              </div>
              <label className="auth-label" htmlFor="booking-availability-notes">
                Availability notes
              </label>
              <textarea
                id="booking-availability-notes"
                value={bookingForm.availabilityNotes}
                onChange={(event) => onBookingFormChange((current) => ({ ...current, availabilityNotes: event.target.value }))}
                placeholder="Available Tuesdays after 2 PM ET, or share the best way to follow up."
              />
              {latestLead ? <div className="lead-success">Linked to your most recent qualification.</div> : null}
              {bookingError ? <div className="auth-error">{bookingError}</div> : null}
              {bookingSuccess ? <div className="lead-success">{bookingSuccess}</div> : null}
              <div className="dashboard-actions">
                <button type="button" className="secondary-button" onClick={() => void onSubmitBooking()}>
                  {isSubmittingBooking ? "Submitting..." : "Submit request"}
                </button>
                {currentUser?.isAuthenticated && latestBooking ? (
                  <button type="button" className="secondary-button" onClick={() => void onDeleteLatestBooking()}>
                    {isSubmittingBooking ? "Working..." : "Delete saved request"}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="sidebar-block sidebar-section-card">
        <div className="sidebar-section-static-header">
          <span>
            <strong>Trust and data use</strong>
            <small>Exactly what is stored and when external providers are used</small>
          </span>
        </div>

        <div className="sidebar-section-static-body trust-list">
          {trustDisclosureLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section className="sidebar-block sidebar-section-card">
        <button type="button" className="sidebar-section-toggle" onClick={() => toggleSection("prompts")}>
          <span>
            <strong>Starter prompts</strong>
            <small>Use these to test deterministic answers and business guidance flows</small>
          </span>
          <span className="sidebar-section-indicator">{openSections.prompts ? "Hide" : "Show"}</span>
        </button>

        {openSections.prompts ? (
          <div className="sidebar-section-body">
            <p>These sample prompts exercise time, services, recommendations, and workflow entry points.</p>
            <div className="prompt-list">
              {starterPrompts.map((prompt) => (
                <button key={prompt} type="button" onClick={() => void onSendPrompt(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </aside>
  );
}