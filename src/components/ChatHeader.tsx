type Props = {
  name: string;
  avatarColor: string;
  isWaiting: boolean;
  onBack: () => void;
  onOpenSettings: () => void;
};

export function ChatHeader({
  name,
  avatarColor,
  isWaiting,
  onBack,
  onOpenSettings,
}: Props) {
  return (
    <header className="chat-header">
      <button type="button" className="header-back" onClick={onBack} aria-label="戻る">
        ‹
      </button>
      <div className="header-profile">
        <div className="header-avatar" style={{ backgroundColor: avatarColor }}>
          {name.charAt(0)}
        </div>
        <div className="header-info">
          <h1>{name}</h1>
          <p>{isWaiting ? "オンライン" : "オンライン"}</p>
        </div>
      </div>
      <button
        type="button"
        className="header-settings"
        onClick={onOpenSettings}
        aria-label="設定"
      >
        ⚙
      </button>
    </header>
  );
}
