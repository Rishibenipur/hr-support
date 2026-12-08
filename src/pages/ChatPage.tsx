import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  FileImage,
  Heart,
  Leaf,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";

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
          : "Pip couldn't read that picture. Please try again.",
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


      <section className="dashboard-main" aria-label="Pip's little desk">
        <div className="dashboard-intro">
          <div className="mascot-stage">
            <img className="mascot-hero" src="/pip-hero.jpg" alt="Pip, a fluffy red panda" />
            <span className="float-badge float-badge-leaf" aria-hidden="true">
              <Leaf size={16} />
            </span>
            <span className="float-badge float-badge-spark" aria-hidden="true">
              <Sparkles size={15} />
            </span>
          </div>
          <span className="dashboard-eyebrow">
            <Sparkles size={12} />
          </span>
          {/* <h1>
            Meet Pip, <span className="headline-accent">your cozy friend.</span>
          </h1>
          <p>Share a picture and Pip will tuck the useful bits into little cards you can copy.</p> */}
        </div>

        {error && (
          <p className="dashboard-error" role="alert">
            {error}
          </p>
        )}

        <div className={`dashboard-grid ${bankDetails ? "dashboard-grid-results" : ""}`}>
          <section className="upload-panel" aria-label="Share a picture">
            <div className="panel-heading">
              <span className="panel-paw" aria-hidden="true"><Leaf size={15} /></span>
              <div>
                <h2>Share a picture</h2>
                <p>A clear photo is all Pip needs.</p>
              </div>
            </div>

            <form onSubmit={submitDetails}>
              <input
                ref={fileInput}
                className="visually-hidden"
                type="file"
                accept="image/*"
                aria-label="Choose a picture"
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
                  {selectedFile ? "Choose a different picture" : "Pick a picture for Pip"}
                </span>
                <span className="upload-copy">PNG, JPG, WEBP and other photos</span>
                <span className="browse-link">
                  Browse photos <ArrowUpRight size={14} />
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
                <Sparkles size={17} />
                Let Pip tidy this
                <ArrowUpRight size={16} className="extract-arrow" />
              </button>
            </form>

            <p className="privacy-note">
              <Heart size={13} />
              Pip only peeks at the picture you share.
            </p>
          </section>

          <section className="results-panel" aria-label="Your little cards" aria-live="polite">
            {bankDetails ? (
              <BankDetailsResults details={bankDetails} onCopyError={showCopyError} />
            ) : isLoading ? (
              <div className="results-loading" role="status" aria-live="polite">
                <img className="results-mascot mascot-bob" src="/buddy-squirrel.jpg" alt="" />
                <span className="panel-step">Pip is looking</span>
                <h2>Reading your picture</h2>
                <p>Gathering the useful bits. This only takes a moment.</p>
                <div
                  className="progress-track results-progress"
                  role="progressbar"
                  aria-label="Pip is looking"
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span />
                </div>
              </div>
            ) : (
              <div className="results-empty">
                <span className="panel-step">Saving a spot</span>
                <h2>Pip is waiting here</h2>
                <p>Your tidy little cards will nest right here once a picture is in.</p>
                <div className="empty-fields" aria-hidden="true">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="dashboard-footer">
          <span className="footer-brand">Pip and friends</span>
          <span className="footer-status"><span className="status-dot" /> Nest is ready</span>
          <button
            className="reset-button"
            type="button"
            onClick={startNewExtraction}
            disabled={isLoading || (!selectedFile && !bankDetails && !error)}
          >
            <RotateCcw size={13} />
            Start fresh
          </button>
        </footer>
      </section>
    </main>
  );
}

export default ChatPage;
