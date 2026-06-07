import { getLastMessage } from "../storage";
import type { Message, OshiProfile } from "../types";
import { formatTime } from "../utils";

type Props = {
  oshis: OshiProfile[];
  messagesByOshiId: Record<string, Message[]>;
  waitingByOshiId: Record<string, boolean>;
  onSelect: (oshiId: string) => void;
  onAdd: () => void;
};

function getPreview(
  messages: Message[],
  isWaiting: boolean,
  oshiName: string,
): string {
  if (isWaiting) {
    const last = getLastMessage(messages);
    if (last?.role === "user") return "返信を考えています…";
  }

  const last = getLastMessage(messages);
  if (!last) return "メッセージを送ってみよう";
  if (last.role === "user") return last.content;
  return `${oshiName}: ${last.content}`;
}

export function TalkList({
  oshis,
  messagesByOshiId,
  waitingByOshiId,
  onSelect,
  onAdd,
}: Props) {
  const sorted = [...oshis].sort((a, b) => {
    const aMsgs = messagesByOshiId[a.id] ?? [];
    const bMsgs = messagesByOshiId[b.id] ?? [];
    const aLast = getLastMessage(aMsgs);
    const bLast = getLastMessage(bMsgs);
    const aTime = aLast?.timestamp?.getTime() ?? 0;
    const bTime = bLast?.timestamp?.getTime() ?? 0;
    return bTime - aTime;
  });

  return (
    <div className="talk-list-screen">
      <header className="talk-list-header">
        <h1>トーク</h1>
        <button type="button" className="talk-add-btn" onClick={onAdd}>
          ＋ 追加
        </button>
      </header>

      <main className="talk-list">
        {sorted.length === 0 ? (
          <div className="talk-empty">
            <p>推しがまだいません</p>
            <button type="button" className="btn-primary" onClick={onAdd}>
              推しを追加する
            </button>
          </div>
        ) : (
          sorted.map((oshi) => {
            const messages = messagesByOshiId[oshi.id] ?? [];
            const last = getLastMessage(messages);
            const isWaiting = !!waitingByOshiId[oshi.id];

            return (
              <button
                key={oshi.id}
                type="button"
                className="talk-item"
                onClick={() => onSelect(oshi.id)}
              >
                <div
                  className="talk-avatar"
                  style={{ backgroundColor: oshi.avatarColor }}
                >
                  {oshi.name.charAt(0)}
                </div>
                <div className="talk-content">
                  <div className="talk-row">
                    <span className="talk-name">{oshi.name}</span>
                    {last && (
                      <span className="talk-time">
                        {formatTime(last.timestamp)}
                      </span>
                    )}
                  </div>
                  <p className={`talk-preview ${isWaiting ? "waiting" : ""}`}>
                    {getPreview(messages, isWaiting, oshi.name)}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </main>
    </div>
  );
}
