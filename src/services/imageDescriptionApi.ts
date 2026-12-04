import type { BankDetails } from "../types/bankDetails";

const API_BASE_URL = (
  import.meta.env.VITE_IMAGE_API_BASE_URL ??
  "https://remedial-grief-recycler.ngrok-free.dev"
).replace(/\/+$/, "");

function normalizeBankDetails(value: unknown): BankDetails {
  if (value == null) {
    return {
      accountNumber: "",
      ifsc: "",
      accountHolderName: "",
      bankName: "",
      branchName: "",
      branchPlace: "",
    };
  }

  if (typeof value !== "object") {
    throw new Error("The image service returned an invalid response.");
  }

  const record = value as Record<string, unknown>;
  function getValue(key: keyof BankDetails): string {
    const field = record[key];
    if (field == null) return "";
    if (typeof field !== "string") {
      throw new Error("The image service returned an invalid response.");
    }
    return field;
  }

  return {
    accountNumber: getValue("accountNumber"),
    ifsc: getValue("ifsc"),
    accountHolderName: getValue("accountHolderName"),
    bankName: getValue("bankName"),
    branchName: getValue("branchName"),
    branchPlace: getValue("branchPlace"),
  };
}

export async function describeBankStatement(file: File): Promise<BankDetails> {
  const formData = new FormData();
  formData.append("bank_statement", file);

  const response = await fetch(`${API_BASE_URL}/image-description`, {
    method: "POST",
    body: formData,
  });
  const responseText = await response.text();

  let payload: unknown;
  try {
    payload = JSON.parse(responseText);
  } catch {
    if (!response.ok) {
      throw new Error(responseText || `Request failed (${response.status})`);
    }
    throw new Error("The image service returned an invalid response.");
  }

  if (!response.ok) {
    const errorPayload = payload as { message?: unknown; error?: unknown };
    const message =
      (typeof errorPayload.message === "string" && errorPayload.message) ||
      (typeof errorPayload.error === "string" && errorPayload.error) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  const imageDescription = (payload as {
    data?: { imageDescription?: unknown } | null;
  } | null)?.data?.imageDescription;
  return normalizeBankDetails(imageDescription);
}
