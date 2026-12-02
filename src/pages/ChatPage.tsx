import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  FileImage,
  Landmark,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  Upload,
} from "lucide-react";
import ChatHeader from "../components/chat/ChatHeader";
import BankDetailsResults from "../components/chat/BankDetailsResults";
import { describeBankStatement } from "../services/imageDescriptionApi";
import type { BankDetails } from "../types/bankDetails";
import "./ChatPage.css";

function ChatPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [bankDetails, setBankDetails] = useState<BankDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to extract bank details.");
      return;
    }

    setError("");
    setBankDetails(null);
    setSelectedFile(file);
    void extractDetails(file);
  }

  async function extractDetails(file: File) {
    if (isLoading) return;

    setError("");
    setIsLoading(true);
    try {
      const details = await describeBankStatement(file);
      setBankDetails(details);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not read the bank statement. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedFile) void extractDetails(selectedFile);
  }

  function startNewExtraction() {
    if (isLoading) return;
    setSelectedFile(null);
    setBankDetails(null);
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  }

  function showCopyError(copyError: Error) {
    setError(copyError.message);
  }

  return (
    <main className="dashboard-app">
      <ChatHeader onNewChat={startNewExtraction} />

      <section className="dashboard-main" aria-label="Bank statement dashboard">
        <div className="dashboard-intro">
          <span className="dashboard-eyebrow">
            <span className="eyebrow-line" />
            STATEMENT TO DETAILS
          </span>
          <h1>BANK DETAILS EXTRACTOR</h1>
          <p>Upload a statement image and get the important account information in minutes.</p>
        </div>

        {error && (
          <p className="dashboard-error" role="alert">
            {error}
          </p>
        )}

        <div className={`dashboard-grid ${bankDetails ? "dashboard-grid-results" : ""}`}>
          <section className="upload-panel" aria-label="Upload a bank statement">
            <div className="panel-heading">
              <span className="panel-step">01</span>
              <div>
                <h2>Upload statement</h2>
                <p>Choose a clear image of your bank statement.</p>
              </div>
            </div>

            <form onSubmit={submitDetails}>
              <input
                ref={fileInput}
                className="visually-hidden"
                type="file"
                accept="image/*"
                aria-label="Choose bank statement image"
                onChange={chooseFile}
                disabled={isLoading}
              />
              <button
                className={`upload-dropzone ${selectedFile ? "upload-dropzone-selected" : ""}`}
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={isLoading}
              >
                {previewUrl ? (
                  <img className="statement-preview" src={previewUrl} alt="Selected statement preview" />
                ) : (
                  <span className="upload-icon">
                    <Upload size={20} />
                  </span>
                )}
                <span className="upload-title">
                  {selectedFile ? "Choose a different image" : "Choose an image to upload"}
                </span>
                <span className="upload-copy">PNG, JPG, WEBP and other image formats</span>
                <span className="browse-link">
                  Browse files <ArrowUpRight size={14} />
                </span>
              </button>

              {selectedFile && (
                <div className="selected-file">
                  <span className="file-icon"><FileImage size={17} /></span>
                  <span className="file-name" title={selectedFile.name}>{selectedFile.name}</span>
                  <Check size={16} className="file-check" aria-label="File selected" />
                </div>
              )}

              <button
                className="extract-button"
                type="submit"
                disabled={!selectedFile || isLoading}
              >
                <Landmark size={17} />
                Extract bank details
                <ArrowUpRight size={16} className="extract-arrow" />
              </button>
            </form>

            <p className="privacy-note">
              <LockKeyhole size={13} />
              Your image is only used to read the details you request.
            </p>
          </section>

          <section className="results-panel" aria-label="Extracted bank details" aria-live="polite">
            {bankDetails ? (
              <BankDetailsResults details={bankDetails} onCopyError={showCopyError} />
            ) : isLoading ? (
              <div className="results-loading" role="status" aria-live="polite">
                <span className="results-loading-icon">
                  <LoaderCircle size={22} />
                </span>
                <span className="panel-step">READING STATEMENT</span>
                <h2>Finding your bank details</h2>
                <p>Uploading the image and identifying account information. This may take a moment.</p>
                <div
                  className="progress-track results-progress"
                  role="progressbar"
                  aria-label="Extracting bank details"
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span />
                </div>
              </div>
            ) : (
              <div className="results-empty">
                <span className="results-icon"><Landmark size={21} /></span>
                <span className="panel-step">02</span>
                <h2>Your details will appear here</h2>
                <p>Upload a statement image and extract the account information to see it organized and ready to copy.</p>
                <div className="empty-fields" aria-hidden="true">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="dashboard-footer">
          <span>Bank Details Autofill</span>
          <span className="footer-status"><span className="status-dot" /> Ready when you are</span>
          <button
            className="reset-button"
            type="button"
            onClick={startNewExtraction}
            disabled={isLoading || (!selectedFile && !bankDetails && !error)}
          >
            <RotateCcw size={13} />
            Start over
          </button>
        </footer>
      </section>
    </main>
  );
}

export default ChatPage;
