export const FIXED_CONSULTATION_FEE_INR = 99;
export const FIXED_CONSULTATION_FEE_PAISE = 9900;

export const TALK_TO_LAWYER_CATEGORIES = [
  "Criminal Law",
  "Civil Law",
  "Property Law",
  "Family Law",
  "Divorce Matters",
  "Corporate Law",
  "Cyber Crime",
  "Consumer Protection",
  "Labour Law",
  "Tax Matters",
  "Other Legal Issues",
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

export function mapToTalkToLawyerCategory(
  input?: string | null
): TalkToLawyerCategory {
  if (!input) return "Criminal Law";
  const lower = input.toLowerCase();

  if (lower.includes("criminal") || lower.includes("bail") || lower.includes("fir") || lower.includes("pocso") || lower.includes("charge")) {
    return "Criminal Law";
  }
  if (lower.includes("divorce")) {
    return "Divorce Matters";
  }
  if (lower.includes("family") || lower.includes("custody") || lower.includes("matrimonial")) {
    return "Family Law";
  }
  if (lower.includes("property") || lower.includes("real-estate") || lower.includes("rera") || lower.includes("sale-deed") || lower.includes("sale deed") || lower.includes("land")) {
    return "Property Law";
  }
  if (lower.includes("cyber") || lower.includes("upi") || lower.includes("it act")) {
    return "Cyber Crime";
  }
  if (lower.includes("consumer")) {
    return "Consumer Protection";
  }
  if (lower.includes("labour") || lower.includes("labor") || lower.includes("employment") || lower.includes("service matter")) {
    return "Labour Law";
  }
  if (lower.includes("tax") || lower.includes("gst")) {
    return "Tax Matters";
  }
  if (lower.includes("corporate") || lower.includes("company") || lower.includes("nclt") || lower.includes("roc") || lower.includes("startup") || lower.includes("business")) {
    return "Corporate Law";
  }
  if (lower.includes("civil") || lower.includes("recovery") || lower.includes("injunction") || lower.includes("contract") || lower.includes("defamation")) {
    return "Civil Law";
  }
  return "Other Legal Issues";
}
