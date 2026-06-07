import { useState } from "react";
import type { OshiProfile } from "../types";

const AVATAR_COLORS = [
  "#ff6b9d",
  "#06c755",
  "#4a90d9",
  "#f5a623",
  "#9b59b6",
  "#e74c3c",
];

type Props = {
  oshi: OshiProfile;
  mode: "add" | "edit";
  onSave: (oshi: OshiProfile) => void;
  onDelete?: () => void;
  onClose: () => void;
};

export function OshiSettings({
  oshi,
  mode,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [draft, setDraft] = useState<OshiProfile>(oshi);

  const handleSave = () => {
    if (!draft.name.trim()) return;
    onSave({ ...draft, name: draft.name.trim() });
  };

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <header className="settings-header">
          <h2>{mode === "add" ? "推しを追加" : "推しの設定"}</h2>
          <button type="button" onClick={onClose} aria-label="閉じる">
            ✕
          </button>
        </header>

        <div className="settings-body">
          <label>
            名前
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="推しの名前"
            />
          </label>

          <label>
            性格・設定
            <textarea
              value={draft.personality}
              onChange={(e) =>
                setDraft({ ...draft, personality: e.target.value })
              }
              placeholder="どんな性格？ファンへの想いは？"
              rows={4}
            />
          </label>

          <label>
            話し方
            <textarea
              value={draft.speechStyle}
              onChange={(e) =>
                setDraft({ ...draft, speechStyle: e.target.value })
              }
              placeholder="敬語？タメ口？口癖は？"
              rows={3}
            />
          </label>

          <fieldset>
            <legend>アイコンカラー</legend>
            <div className="color-picker">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-swatch ${draft.avatarColor === color ? "selected" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setDraft({ ...draft, avatarColor: color })}
                  aria-label={`カラー ${color}`}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <footer className="settings-footer">
          {mode === "edit" && onDelete && (
            <button type="button" className="btn-danger" onClick={onDelete}>
              この推しを削除
            </button>
          )}
          <button
            type="button"
            className="btn-primary"
            onClick={handleSave}
            disabled={!draft.name.trim()}
          >
            {mode === "add" ? "追加する" : "保存する"}
          </button>
        </footer>
      </div>
    </div>
  );
}
