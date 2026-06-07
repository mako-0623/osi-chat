import { useState } from "react";
import { ChatScreen } from "./components/ChatScreen";
import { OshiSettings } from "./components/OshiSettings";
import { TalkList } from "./components/TalkList";
import { useChatStore } from "./hooks/useChatStore";
import type { OshiProfile } from "./types";

type View =
  | { type: "list" }
  | { type: "chat"; oshiId: string }
  | { type: "settings"; oshi: OshiProfile; mode: "add" | "edit" };

export default function App() {
  const store = useChatStore();
  const [view, setView] = useState<View>({ type: "list" });

  const openAddOshi = () => {
    setView({ type: "settings", oshi: store.createNewOshi(), mode: "add" });
  };

  const openEditOshi = (oshi: OshiProfile) => {
    setView({ type: "settings", oshi, mode: "edit" });
  };

  const handleSaveOshi = (oshi: OshiProfile) => {
    if (view.type === "settings" && view.mode === "add") {
      const id = store.addOshi(oshi);
      setView({ type: "chat", oshiId: id });
      return;
    }
    store.updateOshi(oshi);
    if (view.type === "settings") {
      setView({ type: "chat", oshiId: oshi.id });
    }
  };

  const handleDeleteOshi = (oshiId: string) => {
    store.deleteOshi(oshiId);
    setView({ type: "list" });
  };

  const activeOshi =
    view.type === "chat"
      ? store.oshis.find((o) => o.id === view.oshiId)
      : undefined;

  return (
    <div className="app">
      {view.type === "list" && (
        <TalkList
          oshis={store.oshis}
          messagesByOshiId={store.messagesByOshiId}
          waitingByOshiId={store.waitingByOshiId}
          onSelect={(oshiId) => setView({ type: "chat", oshiId })}
          onAdd={openAddOshi}
        />
      )}

      {view.type === "chat" && activeOshi && (
        <ChatScreen
          oshi={activeOshi}
          messages={store.messagesByOshiId[activeOshi.id] ?? []}
          isWaiting={!!store.waitingByOshiId[activeOshi.id]}
          onSend={(text) => store.sendMessage(activeOshi.id, text)}
          onBack={() => setView({ type: "list" })}
          onOpenSettings={() => openEditOshi(activeOshi)}
        />
      )}

      {view.type === "chat" && !activeOshi && (
        <TalkList
          oshis={store.oshis}
          messagesByOshiId={store.messagesByOshiId}
          waitingByOshiId={store.waitingByOshiId}
          onSelect={(oshiId) => setView({ type: "chat", oshiId })}
          onAdd={openAddOshi}
        />
      )}

      {view.type === "settings" && (
        <OshiSettings
          oshi={view.oshi}
          mode={view.mode}
          onSave={handleSaveOshi}
          onDelete={
            view.mode === "edit" ? () => handleDeleteOshi(view.oshi.id) : undefined
          }
          onClose={() => {
            if (view.mode === "add") {
              setView({ type: "list" });
            } else {
              setView({ type: "chat", oshiId: view.oshi.id });
            }
          }}
        />
      )}
    </div>
  );
}
