import { Bot, UserRound } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "../../types/chat";

interface ChatMessageProps {
  message: ChatMessageType;
  isStreaming?: boolean;
}

function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <article
      className={`message-row ${isUser ? "message-row-user" : "message-row-assistant"}`}
      aria-label={isUser ? "Your message" : "Assistant response"}
    >
      <div className={`message-avatar ${isUser ? "message-avatar-user" : ""}`}>
        {isUser ? <UserRound size={17} /> : <Bot size={17} />}
      </div>
      <div className="message-content">
        <span className="message-author">{isUser ? "You" : "Morrow"}</span>
        <div className={`message-bubble ${isUser ? "message-bubble-user" : ""}`}>
          {message.content || (isStreaming ? " " : "")}
          {isStreaming && <span className="streaming-cursor" aria-hidden="true" />}
        </div>
      </div>
    </article>
  );
}

export default ChatMessage;
