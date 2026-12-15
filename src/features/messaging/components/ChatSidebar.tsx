"use client";

import { useMessages } from "../hooks/useMessages";
import { MessageThread } from "./MessageThread";
import { LoadingState } from "@/components/shared/LoadingState";
import { MessageCircle } from "lucide-react";

export function ChatSidebar() {
  const { messages, loading, refresh } = useMessages();

  return (
    <aside className="w-full lg:w-96 bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle size={18} className="text-blue-600" />
        <h3 className="font-semibold text-gray-900">Messages</h3>
        {messages.filter((m) => !m.read).length > 0 && (
          <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
            {messages.filter((m) => !m.read).length}
          </span>
        )}
      </div>
      {loading ? <LoadingState message="Loading messages..." /> : (
        <MessageThread messages={messages} onRefresh={refresh} />
      )}
    </aside>
  );
}