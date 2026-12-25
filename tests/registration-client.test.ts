import { afterEach, describe, expect, it, vi } from "vitest";
import { postRegistrationJson } from "../src/lib/identity/registration-api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("registration API client", () => {
  it("returns parsed JSON on success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ sent: true }), { status: 200 })));

    await expect(postRegistrationJson("/api/auth/email-otp/request", { email: "person@example.com" }))
      .resolves.toEqual({ sent: true });
  });

  it("uses a safe message for empty and non-JSON server responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(
      new Response("", { status: 500 }),
    ).mockResolvedValueOnce(
      new Response("<html>server error</html>", { status: 502 }),
    ));

    await expect(postRegistrationJson("/api/auth/register", {}))
      .rejects.toThrow("The service is temporarily unavailable.");
    await expect(postRegistrationJson("/api/auth/register", {}))
      .rejects.toThrow("The service is temporarily unavailable.");
  });

  it("preserves API errors and safely handles failed network requests", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(
      Response.json({ error: "Verify your email address first." }, { status: 403 }),
    ).mockRejectedValueOnce(new TypeError("fetch failed")));

    await expect(postRegistrationJson("/api/auth/register", {}))
      .rejects.toThrow("Verify your email address first.");
    await expect(postRegistrationJson("/api/auth/register", {}))
      .rejects.toThrow("Could not connect to the server.");
  });

  it("rejects empty or malformed successful responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(
      new Response("", { status: 200 }),
    ).mockResolvedValueOnce(
      new Response("not-json", { status: 200 }),
    ));

    await expect(postRegistrationJson("/api/auth/register", {}))
      .rejects.toThrow("The server returned an invalid response.");
    await expect(postRegistrationJson("/api/auth/register", {}))
      .rejects.toThrow("The server returned an invalid response.");
  });
});
