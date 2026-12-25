type EmailOtpConfigurationOptions = {
  firestoreAvailable: boolean;
  deliveryRequired: boolean;
};

/** Return names only; never expose configured secret values in API responses. */
export function missingEmailOtpConfiguration({ firestoreAvailable, deliveryRequired }: EmailOtpConfigurationOptions): string[] {
  const missing: string[] = [];
  const secret = process.env.EMAIL_OTP_HASH_SECRET;
  if (!secret || secret.length < 32) missing.push("EMAIL_OTP_HASH_SECRET (32+ characters)");
  if (deliveryRequired) {
    if (!process.env.RESEND_API_KEY?.trim()) missing.push("RESEND_API_KEY");
    if (!process.env.EMAIL_FROM?.trim()) missing.push("EMAIL_FROM");
  }
  if (!firestoreAvailable) {
    if (process.env.NODE_ENV === "production") {
      const missingAdmin: string[] = [];
      if (!process.env.FIREBASE_ADMIN_PROJECT_ID?.trim()) missingAdmin.push("FIREBASE_ADMIN_PROJECT_ID");
      if (!process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim()) missingAdmin.push("FIREBASE_ADMIN_CLIENT_EMAIL");
      if (!process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim()) missingAdmin.push("FIREBASE_ADMIN_PRIVATE_KEY");
      missing.push(...(missingAdmin.length > 0 ? missingAdmin : ["Firebase Admin Firestore connection"]));
    } else {
      missing.push("FIREBASE_ADMIN_PROJECT_ID and Firebase Admin credentials/ADC");
    }
  }
  return missing;
}

export function emailOtpConfigurationError(missing: string[]): string {
  return `Email verification is not configured on the server. Missing or invalid settings: ${missing.join(", ")}.`;
}
