/**
 * University email domain validation utility for CampusExchange.
 * Validates normalized emails against the ALLOWED_UNIVERSITY_DOMAINS allowlist.
 *
 * Notice: Email-domain verification proves access to an authorized institutional email domain.
 * It does not independently guarantee or verify current student enrollment.
 */

export const getApprovedDomains = () => {
  const envDomains = process.env.ALLOWED_UNIVERSITY_DOMAINS || "";
  return envDomains
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
};

export const validateUniversityEmail = (email) => {
  if (!email || typeof email !== "string") {
    return { isValid: false, message: "Email is required." };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return { isValid: false, message: "Please provide a valid email address." };
  }

  const parts = normalizedEmail.split("@");
  if (parts.length !== 2) {
    return { isValid: false, message: "Invalid email structure." };
  }

  const domain = parts[1];
  const approvedDomains = getApprovedDomains();

  if (approvedDomains.length === 0) {
    return {
      isValid: false,
      message:
        "University email domain allowlist is not configured. Please set ALLOWED_UNIVERSITY_DOMAINS in the backend configuration.",
    };
  }

  // Exact match or subdomain match (e.g., student.university.edu matches university.edu)
  const isApproved = approvedDomains.some((approved) => {
    return domain === approved || domain.endsWith("." + approved);
  });

  if (!isApproved) {
    return {
      isValid: false,
      message: `Registration requires an approved university email address. The domain '@${domain}' is not on the approved university list.`,
      domain,
    };
  }

  return { isValid: true, normalizedEmail, domain };
};
