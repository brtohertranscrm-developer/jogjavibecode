import { describe, expect, it } from "vite-plus/test";
import { AUTH_SESSION_CONFIG, resolvePasskeyRpId } from "@/lib/auth/server";
import { authPasskey } from "@/lib/db/schema/auth";

describe("auth session and passkey configuration", () => {
  it("keeps sessions alive for 30 days with daily rolling refresh", () => {
    expect(AUTH_SESSION_CONFIG.expiresIn).toBe(60 * 60 * 24 * 30);
    expect(AUTH_SESSION_CONFIG.updateAge).toBe(60 * 60 * 24);
  });

  it("extracts hostname as passkey RP ID and falls back to localhost", () => {
    expect(resolvePasskeyRpId("https://jogjavibecode.my.id")).toBe(
      "jogjavibecode.my.id"
    );
    expect(resolvePasskeyRpId("http://localhost:3000")).toBe("localhost");
    expect(resolvePasskeyRpId("not-a-url")).toBe("localhost");
  });

  it("defines the passkey Drizzle table schema", () => {
    expect(authPasskey).toBeDefined();
    expect(authPasskey.credentialID).toBeDefined();
    expect(authPasskey.userId).toBeDefined();
  });
});
