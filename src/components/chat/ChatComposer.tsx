import { ArrowUp, Square } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";

interface ChatComposerProps {
  isStreaming: boolean;
  onSend: (message: string) => void;
  onStop: () => void;
}

function ChatComposer({ isStreaming, onSend, onStop }: ChatComposerProps) {
  const [value, setValue] = useState("");

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = value.trim();
    if (!message || isStreaming) return;
    onSend(message);
    setValue("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={submitMessage}>
        <textarea
          aria-label="Message"
          placeholder="Ask me anything..."
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={isStreaming}
        />
        {isStreaming ? (
          <button
            className="send-button stop-button"
            onClick={onStop}
            type="button"
            aria-label="Stop generating"
            title="Stop generating"
          >
            <Square size={15} fill="currentColor" />
          </button>
        ) : (
          <button
            className="send-button"
            type="submit"
            disabled={!value.trim()}
            aria-label="Send message"
          >
            <ArrowUp size={19} strokeWidth={2.4} />
          </button>
        )}
      </form>
      <p className="composer-hint">Press Enter to send · Shift + Enter for a new line</p>
    </div>
  );
}

export default ChatComposer;
