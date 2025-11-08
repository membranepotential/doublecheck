import type { AuthResponse } from "./types.js";
import { BASE_URL } from "./config.js";

export class AuthManager {
  private sessionToken?: string;
  private convexToken?: string;

  async authenticate(email: string, password: string): Promise<string> {
    // Sign in
    const signInResponse = await fetch(`${BASE_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!signInResponse.ok) {
      throw new Error(`Authentication failed: ${signInResponse.statusText}`);
    }

    // Extract session token from Set-Cookie header
    const setCookie = signInResponse.headers.get("set-cookie");
    if (setCookie) {
      const match = setCookie.match(/better-auth\.session_token=([^;]+)/);
      if (match) {
        this.sessionToken = decodeURIComponent(match[1]);
      }
    }

    if (!this.sessionToken) {
      throw new Error("Failed to get session token");
    }

    // Get Convex token
    const tokenResponse = await fetch(`${BASE_URL}/api/auth/convex/token`, {
      headers: {
        Cookie: `better-auth.session_token=${encodeURIComponent(this.sessionToken)}`,
      },
    });

    if (!tokenResponse.ok) {
      throw new Error(
        `Failed to get Convex token: ${tokenResponse.statusText}`,
      );
    }

    const tokenData = (await tokenResponse.json()) as AuthResponse;
    this.convexToken = tokenData.token;

    if (!this.convexToken) {
      throw new Error("Failed to get Convex token");
    }

    return this.convexToken;
  }
}
