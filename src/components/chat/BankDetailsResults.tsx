import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { BankDetails } from "../../types/bankDetails";

interface BankDetailsResultsProps {
  details: BankDetails;
  onCopyError: (error: Error) => void;
}

const fields: { key: keyof BankDetails; label: string }[] = [
  { key: "accountHolderName", label: "Account holder" },
  { key: "accountNumber", label: "Account number" },
  { key: "ifsc", label: "IFSC code" },
  { key: "bankName", label: "Bank name" },
  { key: "branchName", label: "Branch name" },
  { key: "branchPlace", label: "Branch location" },
];

function BankDetailsResults({ details, onCopyError }: BankDetailsResultsProps) {
  const [copiedField, setCopiedField] = useState<keyof BankDetails | null>(null);

  async function copyValue(key: keyof BankDetails, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => {
        setCopiedField((current) => current === key ? null : current);
      }, 1600);
    } catch {
      onCopyError(new Error("Could not copy to clipboard. Check your browser clipboard permissions."));
    }
  }

  return (
    <>
      <div className="results-heading">
        <img className="results-heading-photo" src="/buddy-squirrel.jpg" alt="" />
        <div>
          <span className="results-kicker">All tucked in</span>
          <h2>Your little cards</h2>
        </div>
        <span className="result-count">6 little notes</span>
      </div>

      <div className="details-list">
        {fields.map(({ key, label }) => (
          <div className="detail-row" key={key}>
            <div className="detail-text">
              <span className="detail-label">{label}</span>
              <span className="detail-value">{details[key] || "Not available"}</span>
            </div>
            {details[key] && (
              <button
                className={`copy-button ${copiedField === key ? "copy-button-done" : ""}`}
                type="button"
                onClick={() => void copyValue(key, details[key])}
                aria-label={`${copiedField === key ? "Copied" : "Copy"} ${label.toLowerCase()}`}
                title={copiedField === key ? "Copied" : `Copy ${label.toLowerCase()}`}
              >
                {copiedField === key ? <Check size={15} /> : <Copy size={14} />}
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="copy-hint">Tap the little copy mark on any card.</p>
    </>
  );
}

export default BankDetailsResults;
