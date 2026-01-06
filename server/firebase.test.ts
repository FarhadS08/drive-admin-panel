import { describe, expect, it } from "vitest";

describe("Firebase Configuration", () => {
  it("should have valid Firebase environment variables", () => {
    // Check that all required Firebase env vars are set
    expect(process.env.VITE_FIREBASE_API_KEY).toBeDefined();
    expect(process.env.VITE_FIREBASE_AUTH_DOMAIN).toBeDefined();
    expect(process.env.VITE_FIREBASE_PROJECT_ID).toBeDefined();
    expect(process.env.VITE_FIREBASE_STORAGE_BUCKET).toBeDefined();
    expect(process.env.VITE_FIREBASE_MESSAGING_SENDER_ID).toBeDefined();
    expect(process.env.VITE_FIREBASE_APP_ID).toBeDefined();

    // Verify they're not empty
    expect(process.env.VITE_FIREBASE_API_KEY).not.toBe("");
    expect(process.env.VITE_FIREBASE_PROJECT_ID).toBe("drivenet-f4c13");
  });
});
