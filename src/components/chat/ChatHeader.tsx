import { Landmark, Plus } from "lucide-react";

interface ChatHeaderProps {
  onNewChat: () => void;
}

function ChatHeader({ onNewChat }: ChatHeaderProps) {
  return (
    <header className="chat-header">
      <a className="brand" href="/" aria-label="Morrow home">
        <span className="brand-mark">
          <Landmark size={18} strokeWidth={2.2} />
        </span>
        <span>Bank Details</span>
      </a>

      <div className="header-actions">
        <span className="connection-status">
          <span className="status-dot" />
          Secure local extraction
        </span>
       
      </div>
    </header>
  );
}

export default ChatHeader;
