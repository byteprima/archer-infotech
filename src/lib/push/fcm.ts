import "server-only";

/**
 * Firebase Cloud Messaging (HTTP v1) without the Firebase Admin SDK: a
 * service-account JWT is exchanged for a short-lived access token, cached
 * until shortly before it expires, and used to send one message per device.
 *
 * Configuration: FIREBASE_SERVICE_ACCOUNT holds the service account JSON
 * downloaded from Firebase (Project settings → Service accounts). Without it,
 * sending is a silent no-op.
 */

import crypto from "crypto";

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

let cachedAccount: ServiceAccount | null | undefined;
let cachedToken: { value: string; expiresAt: number } | null = null;

function serviceAccount(): ServiceAccount | null {
  if (cachedAccount !== undefined) return cachedAccount;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return (cachedAccount = null);
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccount>;
    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) throw new Error("missing fields");
    cachedAccount = {
      project_id: parsed.project_id,
      client_email: parsed.client_email,
      // Env vars often carry the key's newlines escaped.
      private_key: parsed.private_key.replace(/\\n/g, "\n"),
    };
  } catch (error) {
    console.error("[push] FIREBASE_SERVICE_ACCOUNT is not valid service-account JSON:", error);
    cachedAccount = null;
  }
  return cachedAccount;
}

export function isPushConfigured(): boolean {
  return serviceAccount() !== null;
}

const b64url = (value: string | Buffer) => Buffer.from(value).toString("base64url");

async function accessToken(account: ServiceAccount): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = crypto.createSign("RSA-SHA256").update(`${header}.${claims}`).sign(account.private_key);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${b64url(signature)}`,
    }),
  });
  if (!res.ok) throw new Error(`token exchange failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

export interface PushMessage {
  title: string;
  body: string;
  /** String values only (an FCM rule); read by the app when the notification is tapped. */
  data: Record<string, string>;
}

/**
 * Send to each token. Returns the tokens Firebase says are no longer valid,
 * so the caller can stop using them.
 */
export async function sendPush(tokens: string[], message: PushMessage): Promise<{ sent: number; invalid: string[] }> {
  const account = serviceAccount();
  if (!account || tokens.length === 0) return { sent: 0, invalid: [] };
  const token = await accessToken(account);
  const url = `https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`;

  let sent = 0;
  const invalid: string[] = [];
  await Promise.all(
    tokens.map(async (deviceToken) => {
      const res = await fetch(url, {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({
          message: {
            token: deviceToken,
            notification: { title: message.title, body: message.body },
            data: message.data,
            android: { priority: "HIGH", notification: { sound: "default" } },
            apns: { payload: { aps: { sound: "default" } } },
          },
        }),
      });
      if (res.ok) {
        sent += 1;
        return;
      }
      const text = await res.text();
      // 404 UNREGISTERED: the app was uninstalled or the token rotated.
      if (res.status === 404 || /UNREGISTERED|registration-token-not-registered/i.test(text)) {
        invalid.push(deviceToken);
      } else {
        console.error("[push] send failed", res.status, text.slice(0, 300));
      }
    }),
  );
  return { sent, invalid };
}
