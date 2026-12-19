/** Turn Better Auth error codes into copy a human can act on. */
export function humanizeAuthError(message?: string) {
  if (!message) return "Something went wrong. Please try again.";

  const map: Record<string, string> = {
    invalid_email_or_password: "Email or password is incorrect.",
    user_not_found: "No account found with those details.",
    invalid_password: "Password is incorrect.",
    email_already_exists: "An account with this email already exists.",
    session_expired: "Your session expired. Please sign in again.",
    unauthorized: "You need to sign in to continue.",
    forbidden: "You don't have permission to do that.",
    rate_limited: "Too many attempts. Please wait a moment and try again.",
    provider_not_found: "Social sign-in is not configured yet.",
    failed_to_create_user: "We couldn't create your account. Please try again.",
    something_went_wrong: "Something went wrong. Please try again.",
  };

  return map[message] ?? message;
}
