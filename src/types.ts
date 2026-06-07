export type MessageStatus = "sent" | "read" | "typing" | "pending";

export type Message = {
  id: string;
  role: "user" | "oshi";
  content: string;
  timestamp: Date;
  status?: MessageStatus;
};

export type OshiProfile = {
  id: string;
  name: string;
  personality: string;
  speechStyle: string;
  avatarColor: string;
};

export type AppData = {
  oshis: OshiProfile[];
  messagesByOshiId: Record<string, Message[]>;
};

export const DEFAULT_OSHI_TEMPLATE = {
  name: "推し",
  personality:
    "明るくて優しい性格。ファンのことを大切に思っていて、いつも応援している。少し天然なところもある。",
  speechStyle:
    "タメ口で親しみやすく話す。語尾に「〜だよ」「〜かな？」を使うことが多い。",
  avatarColor: "#ff6b9d",
};

import { generateId } from "./utils";

export function createOshi(overrides: Partial<OshiProfile> = {}): OshiProfile {
  return {
    id: overrides.id ?? generateId(),
    ...DEFAULT_OSHI_TEMPLATE,
    ...overrides,
  };
}
