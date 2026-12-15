"use client";

import { useEffect, useState } from "react";
import { fetchLandlordMessages } from "../services/messaging.service";
import { MessageWithProperty } from "../types/message.types";

export function useMessages() {
  const [messages, setMessages] = useState<MessageWithProperty[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchLandlordMessages();
      setMessages(data.data ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const unreadCount = messages.filter((m) => !m.read).length;

  return { messages, loading, error, unreadCount, refresh: load };
}