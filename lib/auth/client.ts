import { passkeyClient } from "@better-auth/passkey/client";
import { emailOTPClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// No baseURL: the client calls /api/auth on the origin the page was loaded from.
// That keeps production, Workers preview URLs, and localhost on their own origin.
export const authClient = createAuthClient({
  plugins: [emailOTPClient(), passkeyClient()],
});

export const { signIn, signOut, useSession, getSession } = authClient;
