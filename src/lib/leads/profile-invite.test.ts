import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hashInviteToken,
  inviteExpiry,
  inviteMessage,
  inviteState,
  inviteUrl,
  looksLikeInviteToken,
  maskPhone,
  newInviteToken,
  profileUpdates,
  whatsappLink,
} from "./profile-invite";

describe("profile invite tokens", () => {
  it("are 43 url-safe characters and unique", () => {
    const a = newInviteToken();
    const b = newInviteToken();
    assert.ok(looksLikeInviteToken(a));
    assert.notEqual(a, b);
  });

  it("hash deterministically and never equal the token", () => {
    const token = newInviteToken();
    assert.equal(hashInviteToken(token), hashInviteToken(token));
    assert.notEqual(hashInviteToken(token), token);
    assert.match(hashInviteToken(token), /^[0-9a-f]{64}$/);
  });

  it("reject malformed tokens before any lookup", () => {
    assert.equal(looksLikeInviteToken("short"), false);
    assert.equal(looksLikeInviteToken("a".repeat(42) + "/"), false);
  });
});

describe("profile invite state", () => {
  const now = new Date("2026-10-26T10:00:00Z");

  it("is active until the expiry passes", () => {
    const expiresAt = inviteExpiry(now);
    assert.equal(inviteState({ expiresAt, revokedAt: null }, now), "active");
    assert.equal(
      inviteState({ expiresAt, revokedAt: null }, new Date(expiresAt.getTime() + 1)),
      "expired",
    );
  });

  it("expires seven days after it is made", () => {
    assert.equal(inviteExpiry(now).getTime() - now.getTime(), 7 * 24 * 60 * 60 * 1000);
  });

  it("is revoked once cancelled, even before expiry", () => {
    assert.equal(inviteState({ expiresAt: inviteExpiry(now), revokedAt: now }, now), "revoked");
  });
});

describe("profile invite links and messages", () => {
  it("builds the URL without doubled slashes", () => {
    assert.equal(inviteUrl("tok", "https://archerinfotech.in/"), "https://archerinfotech.in/p/tok");
  });

  it("masks all but the ends of the number", () => {
    assert.equal(maskPhone("+91 98765 43210"), "98•••••210");
    assert.equal(maskPhone("9876543210"), "98•••••210");
  });

  it("addresses the student by first name and names the course", () => {
    const text = inviteMessage({ name: "amol patil", course: "Java Full Stack", url: "https://x/p/t" });
    assert.match(text, /^Hi Amol,/);
    assert.match(text, /Java Full Stack enquiry/);
    assert.match(text, /https:\/\/x\/p\/t/);
  });

  it("opens WhatsApp on the lead's own number", () => {
    assert.equal(whatsappLink("98765 43210", "hi"), "https://wa.me/919876543210?text=hi");
    assert.equal(whatsappLink("not a phone", "hi"), null);
  });
});

describe("profile submissions", () => {
  it("never blank out what a counsellor recorded", () => {
    assert.deepEqual(profileUpdates({ city: "", college: "  ", gender: "Female" }), { gender: "Female" });
  });

  it("keep numbers and trim text", () => {
    assert.deepEqual(profileUpdates({ passingYear: 2025, city: " Pune " }), {
      passingYear: 2025,
      city: "Pune",
    });
  });
});
