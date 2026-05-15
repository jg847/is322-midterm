import { createRemoteJWKSet, jwtVerify } from "jose";

const googleJwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export const GOOGLE_OAUTH_STATE_COOKIE = "ai_chatbot_google_oauth_state";

type GoogleOauthConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

type GoogleIdentity = {
  email: string;
  emailVerified: boolean;
  name: string | null;
};

function readRequiredEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

export function getGoogleOauthConfig(origin: string): GoogleOauthConfig | null {
  const clientId = readRequiredEnv("AUTH_GOOGLE_CLIENT_ID");
  const clientSecret = readRequiredEnv("AUTH_GOOGLE_CLIENT_SECRET");

  if (!clientId || !clientSecret) {
    return null;
  }

  return {
    clientId,
    clientSecret,
    redirectUri: readRequiredEnv("AUTH_GOOGLE_REDIRECT_URI") ?? `${origin}/api/auth/google/callback`,
  };
}

export function buildGoogleAuthorizationUrl(config: GoogleOauthConfig, state: string): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export async function exchangeGoogleAuthorizationCode(
  code: string,
  config: GoogleOauthConfig,
): Promise<{ idToken: string }> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
    }),
  });

  const payload = (await response.json()) as { error?: string; error_description?: string; id_token?: string };

  if (!response.ok || typeof payload.id_token !== "string") {
    throw new Error(payload.error_description ?? payload.error ?? "Unable to exchange Google authorization code.");
  }

  return { idToken: payload.id_token };
}

export async function verifyGoogleIdToken(idToken: string, clientId: string): Promise<GoogleIdentity> {
  const { payload } = await jwtVerify(idToken, googleJwks, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
  });

  const email = typeof payload.email === "string" ? payload.email : null;
  const emailVerified = payload.email_verified === true;
  const name = typeof payload.name === "string" ? payload.name : null;

  if (!email || !emailVerified) {
    throw new Error("Google did not return a verified email address for this account.");
  }

  return {
    email,
    emailVerified,
    name,
  };
}