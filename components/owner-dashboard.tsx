import { useEffect, useState } from "react";

import type {
  AdminDashboardData,
  BookingIntakeStatus,
  FollowUpState,
  HomepageContent,
  LeadStatus,
  McpToolRegistryEntry,
  RetentionCleanupResult,
} from "@/components/chat-app-shared";
import {
  formatBookingIntakeStatus,
  formatConversationTimestamp,
  formatFollowUpState,
  formatLeadStatus,
  getNextBookingIntakeStatus,
  getNextFollowUpState,
  getNextLeadStatus,
} from "@/components/chat-app-shared";
import { VoiceRecorder } from "@/components/voice-recorder";
import { defaultHomepageContent } from "@/core/publishing/domain/homepage-content";

type OwnerDashboardProps = {
  dashboard: AdminDashboardData | null;
  isLoadingDashboard: boolean;
  toolRegistry: McpToolRegistryEntry[] | null;
  toolRegistryError: string | null;
  isLoadingToolRegistry: boolean;
  isUpdatingLeadId: string | null;
  isUpdatingBookingId: string | null;
  isUpdatingFollowUpId: string | null;
  isRunningRetentionCleanup: boolean;
  retentionCleanupResult: RetentionCleanupResult | null;
  isExportingAccountId: string | null;
  isDeletingAccountId: string | null;
  isUpdatingSiteTheme: boolean;
  isUpdatingHomepageContent: boolean;
  dashboardError: string | null;
  onUpdateLeadState: (leadId: string, status: LeadStatus) => void | Promise<void>;
  onUpdateBookingState: (intakeId: string, status: BookingIntakeStatus) => void | Promise<void>;
  onUpdateFollowUpState: (followUpId: string, state: FollowUpState) => void | Promise<void>;
  onRunRetentionCleanup: () => void | Promise<void>;
  onExportAccount: (userId: string) => void | Promise<void>;
  onDeleteAccount: (userId: string) => void | Promise<void>;
  onRefreshDashboard: () => void | Promise<void>;
  onUndoSiteThemeChange: () => void | Promise<void>;
  onResetSiteThemeSettings: () => void | Promise<void>;
  onSaveHomepageContent: (homepageContent: HomepageContent) => void | Promise<void>;
};

type OwnerDashboardSection = "publishing" | "system" | "ops";
type PublishingHistoryFilter = "all" | "failed" | "published";

const sectionTabs: Array<{ id: OwnerDashboardSection; label: string; description: string }> = [
  { id: "publishing", label: "Publishing", description: "Recorder, theme, homepage" },
  { id: "system", label: "System", description: "Diagnostics, accounts, history" },
  { id: "ops", label: "Ops", description: "Queues and follow-through" },
];

export function OwnerDashboard({
  dashboard,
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
  dashboardError,
  onUpdateLeadState,
  onUpdateBookingState,
  onUpdateFollowUpState,
  onRunRetentionCleanup,
  onExportAccount,
  onDeleteAccount,
  onRefreshDashboard,
  onUndoSiteThemeChange,
  onResetSiteThemeSettings,
  onSaveHomepageContent,
}: OwnerDashboardProps) {
  const [homepageDraft, setHomepageDraft] = useState<HomepageContent>(dashboard?.homepageContent ?? defaultHomepageContent);
  const [activeSection, setActiveSection] = useState<OwnerDashboardSection>("publishing");
  const [isHomepageEditorOpen, setIsHomepageEditorOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<PublishingHistoryFilter>("failed");

  useEffect(() => {
    setHomepageDraft(dashboard?.homepageContent ?? defaultHomepageContent);
  }, [dashboard]);

  const filteredPublishingActivity = (dashboard?.publishingActivity ?? []).filter((job) => {
    if (historyFilter === "all") {
      return true;
    }

    return job.status === historyFilter;
  });

  function updateHomepageField<Key extends keyof HomepageContent>(key: Key, value: HomepageContent[Key]) {
    setHomepageDraft((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateHomepageCard(index: number, field: "label" | "title" | "body" | "prompt", value: string) {
    setHomepageDraft((current) => ({
      ...current,
      promptCards: current.promptCards.map((card, cardIndex) =>
        cardIndex === index
          ? {
              ...card,
              [field]: value,
            }
          : card,
      ),
    }));
  }

  return (
    <section className="dashboard-panel" aria-busy={isLoadingDashboard}>
      <div className="dashboard-header">
        <div>
          <span className="dashboard-kicker">Owner operations</span>
          <strong>Owner dashboard</strong>
          <span>{dashboard ? `Updated ${formatConversationTimestamp(dashboard.generatedAt)}` : "Protected operational view"}</span>
        </div>
        <p>Publishing comes first, system control second, and live ops queues stay available without dominating the drawer.</p>
      </div>
      {dashboardError ? <div className="auth-error">{dashboardError}</div> : null}

      {dashboard ? (
        <>
          <div className="dashboard-section-shell">
            <div className="dashboard-tabs" role="tablist" aria-label="Owner dashboard sections">
              {sectionTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSection === tab.id}
                  className={`dashboard-tab ${activeSection === tab.id ? "active" : ""}`}
                  onClick={() => setActiveSection(tab.id)}
                >
                  <strong>{tab.label}</strong>
                  <span>{tab.description}</span>
                </button>
              ))}
            </div>

            {activeSection === "publishing" ? (
              <div className="dashboard-tab-panel">
              <section className="dashboard-summary-band">
                <div className="dashboard-summary-copy">
                  <span className="dashboard-kicker">Priority 1</span>
                  <strong>Recorder, reversible theme controls, and launch-page editing live here.</strong>
                  <span>
                    {dashboard.publishingActivity[0]
                      ? `Latest publish: ${dashboard.publishingActivity[0].actionSummary}`
                      : "No publishing activity yet. Start with the recorder or the homepage editor below."}
                  </span>
                </div>
                <div className="dashboard-summary-meta">
                  <span>Published: {dashboard.summary.recentPublishJobs}</span>
                  <span>Failed: {dashboard.publishingActivity.filter((job) => job.status === "failed").length}</span>
                  <span>Undo steps: {dashboard.siteThemeHistoryDepth}</span>
                </div>
              </section>

              <div className="dashboard-stack">
                <section className="dashboard-list-card dashboard-emphasis-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Recorder</span>
                    <h3>Voice publishing</h3>
                    <p>Record a command, publish it, and use undo/reset when a theme change needs to roll back.</p>
                  </div>
                  <div className="dashboard-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      disabled={isUpdatingSiteTheme || dashboard.siteThemeHistoryDepth === 0}
                      onClick={() => void onUndoSiteThemeChange()}
                    >
                      {isUpdatingSiteTheme ? "Working..." : "Undo last theme change"}
                    </button>
                    <button
                      type="button"
                      className="secondary-button"
                      disabled={isUpdatingSiteTheme}
                      onClick={() => void onResetSiteThemeSettings()}
                    >
                      Reset theme to default
                    </button>
                  </div>
                  <VoiceRecorder mode="publish" onPublishComplete={onRefreshDashboard} />
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Site state</span>
                    <h3>Current theme snapshot</h3>
                    <p>Reference the current live values before recording or editing.</p>
                  </div>
                  <div className="voice-publisher-guide compact-guide">
                    <span>Name: {dashboard.siteThemeSettings.chatbotName}</span>
                    <span>Site background: {dashboard.siteThemeSettings.siteBackgroundColor}</span>
                    <span>Chat background: {dashboard.siteThemeSettings.chatBackgroundColor}</span>
                    <span>Chat text: {dashboard.siteThemeSettings.chatTextColor}</span>
                    <span>Accent: {dashboard.siteThemeSettings.accentColor}</span>
                    <span>Secondary accent: {dashboard.siteThemeSettings.accentColorSecondary}</span>
                    <span>Font: {dashboard.siteThemeSettings.fontPreset}</span>
                    <span>Button style: {dashboard.siteThemeSettings.buttonStyle}</span>
                    <span>Radius: {dashboard.siteThemeSettings.radiusPreset}</span>
                    <span>Panel opacity: {dashboard.siteThemeSettings.panelOpacity}</span>
                    <span>Homepage headline: {dashboard.siteThemeSettings.homepageHeadline}</span>
                  </div>
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Examples</span>
                    <h3>High-value voice commands</h3>
                    <p>Keep the command list short and useful instead of burying the recorder under a full glossary.</p>
                  </div>
                  <div className="voice-publisher-guide compact-guide">
                    <span>Set chatbot name to ...</span>
                    <span>Set accent color to teal</span>
                    <span>Set homepage headline to ...</span>
                    <span>Set homepage intro title to ...</span>
                    <span>Set homepage quick prompts to prompt one | prompt two | prompt three</span>
                    <span>Set homepage card 1 title to ...</span>
                    <span>Undo last theme change</span>
                    <span>Reset theme to default</span>
                  </div>
                </section>

                <section className="dashboard-list-card dashboard-emphasis-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Homepage</span>
                    <h3>Structured section editor</h3>
                    <p>Edit only approved launch-page sections. This stays schema-backed and avoids arbitrary page mutation.</p>
                  </div>
                  <div className="dashboard-actions">
                    <button type="button" className="secondary-button" onClick={() => setIsHomepageEditorOpen((current) => !current)}>
                      {isHomepageEditorOpen ? "Hide editor" : "Edit homepage sections"}
                    </button>
                    <button type="button" className="secondary-button" disabled={isUpdatingHomepageContent} onClick={() => void onSaveHomepageContent(homepageDraft)}>
                      {isUpdatingHomepageContent ? "Saving homepage..." : "Save homepage sections"}
                    </button>
                  </div>
                  {isHomepageEditorOpen ? (
                    <>
                      <div className="dashboard-form-grid">
                        <label className="dashboard-field">
                          <span>Intro kicker</span>
                          <input value={homepageDraft.introKicker} onChange={(event) => updateHomepageField("introKicker", event.target.value)} />
                        </label>
                        <label className="dashboard-field">
                          <span>Intro title with history</span>
                          <textarea value={homepageDraft.introTitleWithHistory} onChange={(event) => updateHomepageField("introTitleWithHistory", event.target.value)} rows={2} />
                        </label>
                        <label className="dashboard-field">
                          <span>Intro title without history</span>
                          <textarea value={homepageDraft.introTitleWithoutHistory} onChange={(event) => updateHomepageField("introTitleWithoutHistory", event.target.value)} rows={2} />
                        </label>
                        <label className="dashboard-field">
                          <span>Anonymous note title</span>
                          <textarea value={homepageDraft.anonymousNoteTitle} onChange={(event) => updateHomepageField("anonymousNoteTitle", event.target.value)} rows={2} />
                        </label>
                        <label className="dashboard-field">
                          <span>Anonymous CTA label</span>
                          <input value={homepageDraft.anonymousNoteCtaLabel} onChange={(event) => updateHomepageField("anonymousNoteCtaLabel", event.target.value)} />
                        </label>
                        <label className="dashboard-field">
                          <span>Composer title</span>
                          <input value={homepageDraft.composerTitle} onChange={(event) => updateHomepageField("composerTitle", event.target.value)} />
                        </label>
                        <label className="dashboard-field">
                          <span>Composer subtitle</span>
                          <textarea value={homepageDraft.composerSubtitle} onChange={(event) => updateHomepageField("composerSubtitle", event.target.value)} rows={3} />
                        </label>
                        <label className="dashboard-field">
                          <span>Composer placeholder</span>
                          <textarea value={homepageDraft.composerPlaceholder} onChange={(event) => updateHomepageField("composerPlaceholder", event.target.value)} rows={2} />
                        </label>
                        <label className="dashboard-field dashboard-field-full">
                          <span>Quick prompts (one per line)</span>
                          <textarea
                            value={homepageDraft.quickPrompts.join("\n")}
                            onChange={(event) => updateHomepageField("quickPrompts", event.target.value.split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean))}
                            rows={4}
                          />
                        </label>
                      </div>
                      <div className="dashboard-card-grid">
                        {homepageDraft.promptCards.map((card, index) => (
                          <article key={card.id} className="dashboard-card homepage-editor-card">
                            <span>Card {index + 1}</span>
                            <label className="dashboard-field">
                              <span>Label</span>
                              <input value={card.label} onChange={(event) => updateHomepageCard(index, "label", event.target.value)} />
                            </label>
                            <label className="dashboard-field">
                              <span>Title</span>
                              <textarea value={card.title} onChange={(event) => updateHomepageCard(index, "title", event.target.value)} rows={2} />
                            </label>
                            <label className="dashboard-field">
                              <span>Body</span>
                              <textarea value={card.body} onChange={(event) => updateHomepageCard(index, "body", event.target.value)} rows={3} />
                            </label>
                            <label className="dashboard-field">
                              <span>Prompt</span>
                              <textarea value={card.prompt} onChange={(event) => updateHomepageCard(index, "prompt", event.target.value)} rows={3} />
                            </label>
                          </article>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="dashboard-inline-note">The live preview stays visible below. Open the editor only when you need to change launch sections.</div>
                  )}
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Preview</span>
                    <h3>Homepage launch preview</h3>
                    <p>Review the launch copy and cards without leaving the publishing workspace.</p>
                  </div>
                  <div className="homepage-preview-shell">
                    <div className="homepage-preview-band">
                      <span className="launch-prompt-kicker">{homepageDraft.introKicker}</span>
                      <strong>{homepageDraft.introTitleWithoutHistory}</strong>
                      <span>{dashboard.siteThemeSettings.homepageSubtitle}</span>
                    </div>
                    <div className="homepage-preview-grid">
                      {homepageDraft.promptCards.map((card) => (
                        <article key={card.id} className="homepage-preview-card">
                          <span>{card.label}</span>
                          <strong>{card.title}</strong>
                          <p>{card.body}</p>
                          <small>{card.prompt}</small>
                        </article>
                      ))}
                    </div>
                    <div className="homepage-preview-note">
                      <span>{homepageDraft.anonymousNoteKicker}</span>
                      <strong>{homepageDraft.anonymousNoteTitle}</strong>
                      <button type="button" className="secondary-button" disabled>
                        {homepageDraft.anonymousNoteCtaLabel}
                      </button>
                    </div>
                    <div className="homepage-preview-composer">
                      <strong>{homepageDraft.composerTitle}</strong>
                      <span>{homepageDraft.composerSubtitle}</span>
                      <div>{homepageDraft.composerPlaceholder}</div>
                    </div>
                  </div>
                </section>
              </div>
              </div>
            ) : null}

            {activeSection === "system" ? (
              <div className="dashboard-tab-panel">
              <section className="dashboard-summary-band">
                <div className="dashboard-summary-copy">
                  <span className="dashboard-kicker">System</span>
                  <strong>Diagnostics, account management, and publishing history stay separate from content editing.</strong>
                  <span>
                    {retentionCleanupResult
                      ? `Last cleanup ran ${formatConversationTimestamp(retentionCleanupResult.runAt)}.`
                      : "Use cleanup, exports, and activity review here when you need administrative control."}
                  </span>
                </div>
                <div className="dashboard-summary-meta">
                  <span>Users: {dashboard.summary.registeredUsers}</span>
                  <span>Tools: {toolRegistry?.length ?? 0}</span>
                  <span>History items: {dashboard.publishingActivity.length}</span>
                </div>
              </section>

              <div className="dashboard-stack">
                <section className="dashboard-list-card dashboard-emphasis-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">System</span>
                    <h3>Platform diagnostics</h3>
                    <p>Run cleanup and inspect the deployed MCP inventory without mixing those controls with content editing.</p>
                  </div>
                  <div className="dashboard-actions">
                    <button type="button" className="secondary-button" disabled={isRunningRetentionCleanup} onClick={() => void onRunRetentionCleanup()}>
                      {isRunningRetentionCleanup ? "Running cleanup..." : "Run retention cleanup"}
                    </button>
                  </div>
                  {retentionCleanupResult ? (
                    <article className="dashboard-row">
                      <strong>Last cleanup run</strong>
                      <span>{formatConversationTimestamp(retentionCleanupResult.runAt)}</span>
                      <span>Deleted conversations: {retentionCleanupResult.deletedConversations}</span>
                      <span>Deleted leads: {retentionCleanupResult.deletedLeads}</span>
                      <span>Deleted bookings: {retentionCleanupResult.deletedBookingIntakes}</span>
                      <span>Deleted follow-ups: {retentionCleanupResult.deletedFollowUps}</span>
                    </article>
                  ) : null}
                  {isLoadingToolRegistry ? (
                    <div className="sidebar-empty">Loading MCP tool inventory...</div>
                  ) : toolRegistryError ? (
                    <div className="auth-error">{toolRegistryError}</div>
                  ) : !toolRegistry || toolRegistry.length === 0 ? (
                    <div className="sidebar-empty">No MCP tool inventory is available.</div>
                  ) : (
                    toolRegistry.map((entry) => (
                      <article key={entry.serverId} className="dashboard-row">
                        <strong>{entry.serverId}</strong>
                        <span>Tools: {entry.toolNames.join(", ")}</span>
                        <span>Auth: {entry.authorization}</span>
                        <span>Script: {entry.npmScript}</span>
                        <span>{entry.description}</span>
                      </article>
                    ))
                  )}
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Accounts</span>
                    <h3>Signed-in users</h3>
                    <p>Export user data when requested and remove non-owner accounts when they should no longer persist here.</p>
                  </div>
                  {dashboard.accountQueue.length === 0 ? (
                    <div className="sidebar-empty">No signed-in accounts yet.</div>
                  ) : (
                    dashboard.accountQueue.map((account) => (
                      <article key={account.userId} className="dashboard-row">
                        <strong>{account.email}</strong>
                        <span>{account.role === "owner_admin" ? "Owner/admin" : "User"}</span>
                        <span>
                          {account.conversationCount} conversations · {account.leadCount} leads · {account.bookingIntakeCount} bookings · {account.followUpCount} follow-ups
                        </span>
                        <span>Created {formatConversationTimestamp(account.createdAt)}</span>
                        <div className="dashboard-actions">
                          <button
                            type="button"
                            className="secondary-button"
                            disabled={isExportingAccountId === account.userId || isDeletingAccountId === account.userId}
                            onClick={() => void onExportAccount(account.userId)}
                          >
                            {isExportingAccountId === account.userId ? "Exporting..." : "Export"}
                          </button>
                          {account.role !== "owner_admin" ? (
                            <button
                              type="button"
                              className="secondary-button"
                              disabled={isDeletingAccountId === account.userId || isExportingAccountId === account.userId}
                              onClick={() => void onDeleteAccount(account.userId)}
                            >
                              {isDeletingAccountId === account.userId ? "Deleting..." : "Delete account"}
                            </button>
                          ) : null}
                        </div>
                      </article>
                    ))
                  )}
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">History</span>
                    <h3>Publishing activity</h3>
                    <p>Recent voice-driven publish attempts, including failures that need a more explicit command.</p>
                  </div>
                  <div className="dashboard-filter-row" role="tablist" aria-label="Publishing history filters">
                    {(["failed", "published", "all"] as PublishingHistoryFilter[]).map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        className={`dashboard-filter-chip ${historyFilter === filter ? "active" : ""}`}
                        aria-selected={historyFilter === filter}
                        onClick={() => setHistoryFilter(filter)}
                      >
                        {filter === "failed" ? "Failures first" : filter === "published" ? "Published only" : "All activity"}
                      </button>
                    ))}
                  </div>
                  {filteredPublishingActivity.length === 0 ? (
                    <div className="sidebar-empty">No voice publishing activity yet.</div>
                  ) : (
                    filteredPublishingActivity.map((job) => (
                      <article key={job.publishJobId} className={`dashboard-row dashboard-history-card ${job.status === "failed" ? "failed" : "published"}`}>
                        <strong>{job.actionSummary}</strong>
                        <div className="dashboard-history-meta">
                          <span>{job.status === "published" ? "Published" : "Failed"}</span>
                          <span>{job.contentType.replace(/_/g, " ")}</span>
                          <span>{formatConversationTimestamp(job.createdAt)}</span>
                        </div>
                        <p className="dashboard-history-transcript">{job.transcript}</p>
                        {job.errorMessage ? <p className="dashboard-history-error">{job.errorMessage}</p> : null}
                      </article>
                    ))
                  )}
                </section>
              </div>
              </div>
            ) : null}

            {activeSection === "ops" ? (
              <div className="dashboard-tab-panel">
              <section className="dashboard-summary-band">
                <div className="dashboard-summary-copy">
                  <span className="dashboard-kicker">Ops</span>
                  <strong>{dashboard.summary.newLeads + dashboard.summary.openIntakes + dashboard.summary.followUpAwaitingResponse} items currently need follow-through.</strong>
                  <span>Ops stays last because usage is still light, but the queues remain here when you need to move work forward.</span>
                </div>
                <div className="dashboard-summary-meta">
                  <span>Awaiting follow-up: {dashboard.summary.followUpAwaitingResponse}</span>
                  <span>Open intakes: {dashboard.summary.openIntakes}</span>
                  <span>New leads: {dashboard.summary.newLeads}</span>
                  <span>Active conversations: {dashboard.conversationMetrics.activeConversations}</span>
                </div>
              </section>

              <div className="dashboard-grid dashboard-grid-compact">
                <article className="dashboard-card">
                  <span>Awaiting follow-up</span>
                  <strong>{dashboard.summary.followUpAwaitingResponse}</strong>
                  <small>People or requests waiting on the next owner touch.</small>
                </article>
                <article className="dashboard-card">
                  <span>Open intakes</span>
                  <strong>{dashboard.summary.openIntakes}</strong>
                  <small>Booking requests still in active workflow.</small>
                </article>
                <article className="dashboard-card">
                  <span>New leads</span>
                  <strong>{dashboard.summary.newLeads}</strong>
                  <small>Fresh qualification records waiting for review.</small>
                </article>
                <article className="dashboard-card">
                  <span>Active conversations</span>
                  <strong>{dashboard.conversationMetrics.activeConversations}</strong>
                  <small>Conversation volume that may still turn into work.</small>
                </article>
              </div>

              <div className="dashboard-stack">
                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Queue</span>
                    <h3>Follow-up queue</h3>
                    <p>Track owner obligations and move each follow-up record through the visible lifecycle.</p>
                  </div>
                  {dashboard.followUpQueue.length === 0 ? (
                    <div className="sidebar-empty">No follow-up records yet.</div>
                  ) : (
                    dashboard.followUpQueue.map((followUp) => {
                      const nextState = getNextFollowUpState(followUp.state);

                      return (
                        <article key={followUp.followUpId} className="dashboard-row">
                          <strong>{formatFollowUpState(followUp.state)}</strong>
                          <span>
                            {followUp.intakeId ? `Intake ${followUp.intakeId.slice(0, 8)}` : "No intake linked"}
                            {followUp.leadId ? ` · Lead ${followUp.leadId.slice(0, 8)}` : ""}
                          </span>
                          <span>{followUp.ownerActionRequired ? "Owner action required" : "No owner action required"}</span>
                          <div className="dashboard-actions">
                            {nextState ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingFollowUpId === followUp.followUpId}
                                onClick={() => void onUpdateFollowUpState(followUp.followUpId, nextState)}
                              >
                                {isUpdatingFollowUpId === followUp.followUpId ? "Updating..." : `Mark ${formatFollowUpState(nextState)}`}
                              </button>
                            ) : null}
                            {followUp.state !== "closed" ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingFollowUpId === followUp.followUpId}
                                onClick={() => void onUpdateFollowUpState(followUp.followUpId, "closed")}
                              >
                                Close
                              </button>
                            ) : null}
                          </div>
                        </article>
                      );
                    })
                  )}
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Queue</span>
                    <h3>Lead queue</h3>
                    <p>Review business context, validate fit, and advance each qualified lead to the next owner state.</p>
                  </div>
                  {dashboard.leadQueue.length === 0 ? (
                    <div className="sidebar-empty">No leads captured yet.</div>
                  ) : (
                    dashboard.leadQueue.map((lead) => {
                      const nextStatus = getNextLeadStatus(lead.status);

                      return (
                        <article key={lead.leadId} className="dashboard-row">
                          <strong>{lead.businessContextSummary}</strong>
                          <span>{lead.recommendedServiceCategory} · {lead.urgency}</span>
                          <span>Problem: {lead.problemStatement}</span>
                          <span>Outcome: {lead.desiredOutcome}</span>
                          <span>{lead.conversationLabel ? `Conversation: ${lead.conversationLabel}` : "Conversation: none linked"}</span>
                          <span>Status: {formatLeadStatus(lead.status)}</span>
                          <div className="dashboard-actions">
                            {nextStatus ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingLeadId === lead.leadId}
                                onClick={() => void onUpdateLeadState(lead.leadId, nextStatus)}
                              >
                                {isUpdatingLeadId === lead.leadId ? "Updating..." : `Mark ${formatLeadStatus(nextStatus)}`}
                              </button>
                            ) : null}
                            {lead.status !== "closed" ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingLeadId === lead.leadId}
                                onClick={() => void onUpdateLeadState(lead.leadId, "closed")}
                              >
                                Close
                              </button>
                            ) : null}
                          </div>
                        </article>
                      );
                    })
                  )}
                </section>

                <section className="dashboard-list-card">
                  <div className="dashboard-section-head">
                    <span className="dashboard-kicker">Queue</span>
                    <h3>Booking queue</h3>
                    <p>Confirm the next requested step, check contact context, and close or invalidate requests when needed.</p>
                  </div>
                  {dashboard.bookingQueue.length === 0 ? (
                    <div className="sidebar-empty">No booking requests yet.</div>
                  ) : (
                    dashboard.bookingQueue.map((intake) => {
                      const nextStatus = getNextBookingIntakeStatus(intake.status);

                      return (
                        <article key={intake.intakeId} className="dashboard-row">
                          <strong>{intake.contactSummary}</strong>
                          <span>{intake.requestedService} · {intake.preferredNextStep.replace(/_/g, " ")}</span>
                          <span>Reply email: {intake.contactEmail}</span>
                          <span>{intake.availabilityNotes ? `Availability: ${intake.availabilityNotes}` : "Availability: not provided"}</span>
                          <span>{intake.linkedLeadId ? `Linked lead: ${intake.linkedLeadId.slice(0, 8)}` : "Linked lead: none"}</span>
                          <span>{intake.conversationLabel ? `Conversation: ${intake.conversationLabel}` : "Conversation: none linked"}</span>
                          <span>Status: {formatBookingIntakeStatus(intake.status)}</span>
                          <div className="dashboard-actions">
                            {nextStatus ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingBookingId === intake.intakeId}
                                onClick={() => void onUpdateBookingState(intake.intakeId, nextStatus)}
                              >
                                {isUpdatingBookingId === intake.intakeId ? "Updating..." : `Mark ${formatBookingIntakeStatus(nextStatus)}`}
                              </button>
                            ) : null}
                            {intake.status !== "invalid" && intake.status !== "closed" ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingBookingId === intake.intakeId}
                                onClick={() => void onUpdateBookingState(intake.intakeId, "invalid")}
                              >
                                Mark invalid
                              </button>
                            ) : null}
                            {intake.status !== "closed" ? (
                              <button
                                type="button"
                                className="secondary-button"
                                disabled={isUpdatingBookingId === intake.intakeId}
                                onClick={() => void onUpdateBookingState(intake.intakeId, "closed")}
                              >
                                Close
                              </button>
                            ) : null}
                          </div>
                        </article>
                      );
                    })
                  )}
                </section>
              </div>
              </div>
            ) : null}
          </div>
        </>
      ) : isLoadingDashboard ? (
        <div className="sidebar-empty">Loading dashboard...</div>
      ) : (
        <div className="sidebar-empty">No dashboard data is available yet.</div>
      )}
    </section>
  );
}