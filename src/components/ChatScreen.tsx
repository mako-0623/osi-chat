import { useEffect, useRef } from "react";
import type { Message, OshiProfile } from "../types";
import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { MessageBubble } from "./MessageBubble";

type Props = {
  oshi: OshiProfile;
  messages: Message[];
  isWaiting: boolean;
  onSend: (text: string) => void;
  onBack: () => void;
  onOpenSettings: () => void;
};

export function ChatScreen({
  oshi,
  messages,
  isWaiting,
  onSend,
  onBack,
  onOpenSettings,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chat-screen">
      <ChatHeader
        name={oshi.name}
        avatarColor={oshi.avatarColor}
        isWaiting={isWaiting}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      <main className="message-list">
        {messages.length === 0 && (
          <div className="empty-state">
            <div
              className="empty-avatar"
              style={{ backgroundColor: oshi.avatarColor }}
            >
              {oshi.name.charAt(0)}
            </div>
            <p>
              {oshi.name}にメッセージを送ってみよう
              <br />
              <span className="empty-hint">
                1〜3分後に推しが返信してくれます
              </span>
            </p>
          </div>
        )}

        {messages.map((message, index) => {
          const prev = messages[index - 1];
          const showAvatar =
            message.role === "oshi" &&
            (message.status === "typing" ||
              prev?.role !== "oshi" ||
              prev?.status === "typing");

          return (
            <MessageBubble
              key={message.id}
              message={message}
              oshiName={oshi.name}
              showAvatar={showAvatar}
              avatarColor={oshi.avatarColor}
            />
          );
        })}
        <div ref={bottomRef} />
      </main>

      <ChatInput
        onSend={onSend}
        disabled={isWaiting}
        placeholder={
          isWaiting
            ? `${oshi.name}の返信を待っています…`
            : "メッセージを入力"
        }
      />
    </div>
  );
}
