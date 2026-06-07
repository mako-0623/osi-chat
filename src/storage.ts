import type { AppData, Message, OshiProfile } from "./types";
import { createOshi } from "./types";
import { generateId } from "./utils";

const STORAGE_KEY = "oshi-chat-data";
const LEGACY_KEY = "oshi-chat-profile";

type StoredMessage = Omit<Message, "timestamp"> & { timestamp: string };

type StoredData = {
  oshis: OshiProfile[];
  messagesByOshiId: Record<string, StoredMessage[]>;
};

function serializeMessages(messages: Message[]): StoredMessage[] {
  return messages.map((m) => ({
    ...m,
    timestamp: m.timestamp.toISOString(),
  }));
}

function deserializeMessages(messages: StoredMessage[]): Message[] {
  return messages.map((m) => ({
    ...m,
    timestamp: new Date(m.timestamp),
  }));
}

function migrateLegacy(): AppData | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<OshiProfile>;
    const oshi = createOshi({
      id: generateId(),
      name: parsed.name,
      personality: parsed.personality,
      speechStyle: parsed.speechStyle,
      avatarColor: parsed.avatarColor,
    });

    localStorage.removeItem(LEGACY_KEY);
    return { oshis: [oshi], messagesByOshiId: { [oshi.id]: [] } };
  } catch {
    return null;
  }
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as StoredData;
      const messagesByOshiId: Record<string, Message[]> = {};
      for (const [id, msgs] of Object.entries(data.messagesByOshiId ?? {})) {
        messagesByOshiId[id] = deserializeMessages(msgs);
      }
      return {
        oshis: data.oshis ?? [],
        messagesByOshiId,
      };
    }
  } catch {
    /* ignore */
  }

  const migrated = migrateLegacy();
  if (migrated) return migrated;

  const oshi = createOshi();
  return { oshis: [oshi], messagesByOshiId: { [oshi.id]: [] } };
}

export function saveAppData(data: AppData): void {
  const stored: StoredData = {
    oshis: data.oshis,
    messagesByOshiId: {},
  };

  for (const [id, msgs] of Object.entries(data.messagesByOshiId)) {
    stored.messagesByOshiId[id] = serializeMessages(msgs);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

export function getLastMessage(messages: Message[]): Message | undefined {
  return [...messages]
    .reverse()
    .find((m) => m.status !== "typing" && m.content.trim());
}
