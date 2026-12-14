import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { shouldAutoLogin } from "./dev-auto-login";

const ok = { nodeEnv: "development", flag: "1", host: "localhost:3000" };

describe("shouldAutoLogin", () => {
  it("signs in on localhost in development with the flag on", () => {
    assert.equal(shouldAutoLogin(ok), true);
    assert.equal(shouldAutoLogin({ ...ok, host: "127.0.0.1:3000" }), true);
    assert.equal(shouldAutoLogin({ ...ok, host: "[::1]:3000" }), true);
    assert.equal(shouldAutoLogin({ ...ok, forwardedFor: "::1" }), true);
  });

  it("never in production", () => {
    assert.equal(shouldAutoLogin({ ...ok, nodeEnv: "production" }), false);
    assert.equal(shouldAutoLogin({ ...ok, nodeEnv: undefined }), false);
  });

  it("never without the flag", () => {
    assert.equal(shouldAutoLogin({ ...ok, flag: undefined }), false);
    assert.equal(shouldAutoLogin({ ...ok, flag: "true" }), false);
  });

  it("never for another host or a forwarded request", () => {
    assert.equal(shouldAutoLogin({ ...ok, host: "archerinfotech.in" }), false);
    assert.equal(shouldAutoLogin({ ...ok, host: "192.168.1.5:3000" }), false);
    assert.equal(shouldAutoLogin({ ...ok, host: "localhost.evil.com" }), false);
    assert.equal(shouldAutoLogin({ ...ok, forwardedFor: "203.0.113.9" }), false);
    assert.equal(shouldAutoLogin({ ...ok, forwardedHost: "abc.ngrok.io" }), false);
  });
});
