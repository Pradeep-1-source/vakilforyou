export const FIXED_CONSULTATION_FEE_INR = 99;
export const FIXED_CONSULTATION_FEE_PAISE = 9900;

export const TALK_TO_LAWYER_CATEGORIES = [
  "Criminal Law",
  "Property Law",
  "Civil Law",
  "Family Law",
  "Money & Financial Disputes",
  "Labour Law",
  "Cheque Bounce",
  "Cyber Crime",
  "Domestic Violence",
  "Consumer Complaints",
  "Other Legal Problems",
] as const;

export type TalkToLawyerCategory = (typeof TALK_TO_LAWYER_CATEGORIES)[number];

export const TALK_TO_LAWYER_LANGUAGES = [
  "English",
  "Tamil",
  "Hindi",
  "Telugu",
  "Malayalam",
  "Kannada",
  "Bengali",
  "Marathi",
] as const;

export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return digits.slice(1);
  }
  return null;
}

export function mapToTalkToLawyerCategory(
  input?: string | null
): TalkToLawyerCategory {
  if (!input) return "Criminal Law";
  const lower = input.toLowerCase();

  if (
    lower.includes("criminal") ||
    lower.includes("bail") ||
    lower.includes("fir") ||
    lower.includes("pocso") ||
    lower.includes("charge")
  ) {
    return "Criminal Law";
  }
  if (
    lower.includes("property") ||
    lower.includes("real-estate") ||
    lower.includes("rera") ||
    lower.includes("sale-deed") ||
    lower.includes("sale deed") ||
    lower.includes("land")
  ) {
    return "Property Law";
  }
  if (lower.includes("domestic")) {
    return "Domestic Violence";
  }
  if (
    lower.includes("family") ||
    lower.includes("divorce") ||
    lower.includes("custody") ||
    lower.includes("matrimonial")
  ) {
    return "Family Law";
  }
  if (lower.includes("cheque") || lower.includes("138")) {
    return "Cheque Bounce";
  }
  if (
    lower.includes("money") ||
    lower.includes("financial") ||
    lower.includes("recovery") ||
    lower.includes("loan") ||
    lower.includes("tax") ||
    lower.includes("gst")
  ) {
    return "Money & Financial Disputes";
  }
  if (
    lower.includes("labour") ||
    lower.includes("labor") ||
    lower.includes("employment") ||
    lower.includes("service matter")
  ) {
    return "Labour Law";
  }
  if (lower.includes("cyber") || lower.includes("upi") || lower.includes("it act")) {
    return "Cyber Crime";
  }
  if (lower.includes("consumer")) {
    return "Consumer Complaints";
  }
  if (
    lower.includes("civil") ||
    lower.includes("injunction") ||
    lower.includes("contract") ||
    lower.includes("defamation")
  ) {
    return "Civil Law";
  }
  return "Other Legal Problems";
}
