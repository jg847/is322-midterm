export type PublishContentType = "about" | "contact_pathway" | "service" | "theme_setting" | "homepage_section";

export type PublishJobStatus = "published" | "failed";

export type PublishJobRecord = {
  publishJobId: string;
  actorUserId: string;
  contentType: PublishContentType;
  actionSummary: string;
  transcript: string;
  status: PublishJobStatus;
  sourceAudioPath: string;
  sourceAudioMimeType: string;
  sourceAudioBytes: number;
  createdAt: string;
  publishedAt: string | null;
  errorMessage: string | null;
};