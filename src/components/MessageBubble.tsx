import type { Message } from "../types";
import { formatTime } from "../utils";
import { TypingIndicator } from "./TypingIndicator";

type Props = {
  message: Message;
  oshiName: string;
  showAvatar: boolean;
  avatarColor: string;
};

export function MessageBubble({
  message,
  oshiName,
  showAvatar,
  avatarColor,
}: Props) {
  const isUser = message.role === "user";

  if (message.status === "typing") {
    return (
      <div className="message-row oshi">
        {showAvatar ? (
          <div className="avatar" style={{ backgroundColor: avatarColor }}>
            {oshiName.charAt(0)}
          </div>
        ) : (
          <div className="avatar-spacer" />
        )}
        <div className="bubble-group">
          <TypingIndicator />
        </div>
      </div>
    );
  }

  return (
    <div className={`message-row ${isUser ? "user" : "oshi"}`}>
      {!isUser && showAvatar ? (
        <div className="avatar" style={{ backgroundColor: avatarColor }}>
          {oshiName.charAt(0)}
        </div>
      ) : !isUser ? (
        <div className="avatar-spacer" />
      ) : null}

      <div className="bubble-group">
        <div className={`bubble ${isUser ? "user-bubble" : "oshi-bubble"}`}>
          {message.content}
        </div>
        <div className="meta">
          {!isUser && <span className="time">{formatTime(message.timestamp)}</span>}
          {isUser && (
            <>
              {message.status === "read" && (
                <span className="read-status">既読</span>
              )}
              <span className="time">{formatTime(message.timestamp)}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
