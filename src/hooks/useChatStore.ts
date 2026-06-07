import { useCallback, useEffect, useRef, useState } from "react";
import { loadAppData, saveAppData } from "../storage";
import type { AppData, Message, OshiProfile } from "../types";
import { createOshi } from "../types";
import { generateId, randomDelayMs } from "../utils";

type PendingReply = {
  timeoutId: ReturnType<typeof setTimeout>;
  typingTimeoutId?: ReturnType<typeof setTimeout>;
  readTimeoutId?: ReturnType<typeof setTimeout>;
};

export function useChatStore() {
  const [data, setData] = useState<AppData>(loadAppData);
  const [waitingByOshiId, setWaitingByOshiId] = useState<Record<string, boolean>>(
    {},
  );
  const dataRef = useRef(data);
  const pendingByOshiId = useRef<Record<string, PendingReply>>({});
  const oshiMapRef = useRef<Record<string, OshiProfile>>({});

  useEffect(() => {
    dataRef.current = data;
    oshiMapRef.current = Object.fromEntries(data.oshis.map((o) => [o.id, o]));
    saveAppData(data);
  }, [data]);

  const setMessages = useCallback((oshiId: string, messages: Message[]) => {
    setData((prev) => ({
      ...prev,
      messagesByOshiId: { ...prev.messagesByOshiId, [oshiId]: messages },
    }));
  }, []);

  const clearPending = useCallback((oshiId: string) => {
    const pending = pendingByOshiId.current[oshiId];
    if (pending) {
      clearTimeout(pending.timeoutId);
      if (pending.typingTimeoutId) clearTimeout(pending.typingTimeoutId);
      if (pending.readTimeoutId) clearTimeout(pending.readTimeoutId);
      delete pendingByOshiId.current[oshiId];
    }
    setWaitingByOshiId((prev) => {
      if (!prev[oshiId]) return prev;
      const next = { ...prev };
      delete next[oshiId];
      return next;
    });
  }, []);

  const fetchOshiReply = async (oshi: OshiProfile, history: Message[]) => {
    const chatHistory = history
      .filter((m) => m.status !== "typing" && m.status !== "pending")
      .map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      }));

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: chatHistory,
        oshi: {
          name: oshi.name,
          personality: oshi.personality,
          speechStyle: oshi.speechStyle,
        },
      }),
    });

    if (!response.ok) throw new Error("Failed to fetch reply");

    const result = (await response.json()) as { reply: string };
    return result.reply;
  };

  const sendMessage = useCallback(
    (oshiId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed || waitingByOshiId[oshiId]) return;

      const oshi = oshiMapRef.current[oshiId];
      if (!oshi) return;

      const userMessage: Message = {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
        status: "sent",
      };

      const currentMessages = dataRef.current.messagesByOshiId[oshiId] ?? [];
      const nextMessages = [...currentMessages, userMessage];
      setMessages(oshiId, nextMessages);
      setWaitingByOshiId((prev) => ({ ...prev, [oshiId]: true }));

      const delayMs = randomDelayMs(1, 3);
      const readDelayMs = Math.min(delayMs * 0.3, 15000);
      const typingDelayMs = Math.max(delayMs - 8000, delayMs * 0.7);

      const readTimeoutId = setTimeout(() => {
        setData((prev) => {
          const msgs = prev.messagesByOshiId[oshiId] ?? [];
          return {
            ...prev,
            messagesByOshiId: {
              ...prev.messagesByOshiId,
              [oshiId]: msgs.map((m) =>
                m.id === userMessage.id ? { ...m, status: "read" as const } : m,
              ),
            },
          };
        });
      }, readDelayMs);

      const typingTimeoutId = setTimeout(() => {
        setData((prev) => {
          const msgs = prev.messagesByOshiId[oshiId] ?? [];
          if (msgs.some((m) => m.status === "typing")) return prev;
          return {
            ...prev,
            messagesByOshiId: {
              ...prev.messagesByOshiId,
              [oshiId]: [
                ...msgs,
                {
                  id: generateId(),
                  role: "oshi" as const,
                  content: "",
                  timestamp: new Date(),
                  status: "typing" as const,
                },
              ],
            },
          };
        });
      }, typingDelayMs);

      const replyTimeoutId = setTimeout(async () => {
        clearTimeout(readTimeoutId);

        const latestOshi = oshiMapRef.current[oshiId] ?? oshi;
        const history = (dataRef.current.messagesByOshiId[oshiId] ?? []).filter(
          (m) => m.status !== "typing",
        );

        try {
          const reply = await fetchOshiReply(latestOshi, history);

          setData((prev) => {
            const msgs = (prev.messagesByOshiId[oshiId] ?? []).filter(
              (m) => m.status !== "typing",
            );
            return {
              ...prev,
              messagesByOshiId: {
                ...prev.messagesByOshiId,
                [oshiId]: [
                  ...msgs,
                  {
                    id: generateId(),
                    role: "oshi" as const,
                    content: reply,
                    timestamp: new Date(),
                  },
                ],
              },
            };
          });
        } catch {
          setData((prev) => {
            const msgs = (prev.messagesByOshiId[oshiId] ?? []).filter(
              (m) => m.status !== "typing",
            );
            return {
              ...prev,
              messagesByOshiId: {
                ...prev.messagesByOshiId,
                [oshiId]: [
                  ...msgs,
                  {
                    id: generateId(),
                    role: "oshi" as const,
                    content:
                      "ごめんね、今ちょっと返信できなかった…もう一回話しかけて？",
                    timestamp: new Date(),
                  },
                ],
              },
            };
          });
        } finally {
          clearPending(oshiId);
        }
      }, delayMs);

      pendingByOshiId.current[oshiId] = {
        timeoutId: replyTimeoutId,
        typingTimeoutId,
        readTimeoutId,
      };
    },
    [waitingByOshiId, setMessages, clearPending],
  );

  const addOshi = useCallback((oshi: OshiProfile) => {
    setData((prev) => ({
      oshis: [...prev.oshis, oshi],
      messagesByOshiId: { ...prev.messagesByOshiId, [oshi.id]: [] },
    }));
    return oshi.id;
  }, []);

  const updateOshi = useCallback((oshi: OshiProfile) => {
    setData((prev) => ({
      ...prev,
      oshis: prev.oshis.map((o) => (o.id === oshi.id ? oshi : o)),
    }));
  }, []);

  const deleteOshi = useCallback(
    (oshiId: string) => {
      clearPending(oshiId);
      setData((prev) => {
        const { [oshiId]: _, ...restMessages } = prev.messagesByOshiId;
        return {
          oshis: prev.oshis.filter((o) => o.id !== oshiId),
          messagesByOshiId: restMessages,
        };
      });
    },
    [clearPending],
  );

  const createNewOshi = useCallback(() => createOshi(), []);

  return {
    oshis: data.oshis,
    messagesByOshiId: data.messagesByOshiId,
    waitingByOshiId,
    sendMessage,
    addOshi,
    updateOshi,
    deleteOshi,
    createNewOshi,
  };
}
