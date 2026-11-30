// Marks a browser that already received the sign-up bonus, so creating a
// second account from the same device doesn't hand out more free coins.
export const BONUS_COOKIE = "oscar_bonus_used";
export const BONUS_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 365 * 24 * 60 * 60,
  path: "/",
};

// Google sign-in is on when both keys are set (Google Cloud Console → APIs &
// Services → Credentials → OAuth client ID, type "Web application").
export function isGoogleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
