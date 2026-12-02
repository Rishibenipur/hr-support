import type { BankDetails } from "../types/bankDetails";

const API_BASE_URL = (
  import.meta.env.VITE_IMAGE_API_BASE_URL ??
  "https://remedial-grief-recycler.ngrok-free.dev"
).replace(/\/+$/, "");

const detailKeys: (keyof BankDetails)[] = [
  "accountNumber",
  "ifsc",
  "accountHolderName",
  "bankName",
  "branchName",
  "branchPlace",
];

function isBankDetails(value: unknown): value is BankDetails {
  if (!value || typeof value !== "object") return false;
  return detailKeys.every((key) => typeof (value as Record<string, unknown>)[key] === "string");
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
    data?: { imageDescription?: unknown };
  })?.data?.imageDescription;
  if (!isBankDetails(imageDescription)) {
    throw new Error("The image service response is missing bank account details.");
  }

  return imageDescription;
}
