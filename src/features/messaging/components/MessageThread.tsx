"use client";

import { useState } from "react";
import { MessageWithProperty } from "../types/message.types";
import { markMessageRead } from "../services/messaging.service";
import { Badge } from "@/components/ui/Badge";
import { formatRelativeTime } from "@/utils/formatDate";
import { Phone, Mail, MessageCircle } from "lucide-react";

interface MessageThreadProps {
  messages:  MessageWithProperty[];
  onRefresh: () => void;
}

export function MessageThread({ messages, onRefresh }: MessageThreadProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  async function handleExpand(id: string, isRead: boolean) {
    setExpanded((p) => (p === id ? null : id));
    if (!isRead) {
      await markMessageRead(id);
      onRefresh();
    }
  }

  if (messages.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        <MessageCircle size={32} className="mx-auto mb-2 opacity-40" />
        No messages yet
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`rounded-2xl border cursor-pointer transition-all
            ${msg.read ? "border-gray-100 bg-white" : "border-blue-200 bg-blue-50"}
            ${expanded === msg.id ? "shadow-md" : "shadow-sm hover:shadow"}`}
          onClick={() => handleExpand(msg.id, msg.read)}
        >
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0
                ${msg.read ? "bg-gray-200" : "bg-blue-500"}`} />
              <div className="min-w-0">
                <p className="font-medium text-gray-900 text-sm truncate">{msg.senderName}</p>
                <p className="text-xs text-gray-500 truncate">{msg.property.title}</p>
              </div>
            </div>
            <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
              {formatRelativeTime(msg.createdAt)}
            </span>
          </div>

          {expanded === msg.id && (
            <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-2">
              <p className="text-sm text-gray-700 leading-relaxed">{msg.message}</p>
              <div className="flex flex-wrap gap-3 text-xs text-gray-500 pt-1">
                {msg.senderPhone && (
                  <a href={`tel:${msg.senderPhone}`} className="flex items-center gap-1 hover:text-blue-600">
                    <Phone size={12} /> {msg.senderPhone}
                  </a>
                )}
                {msg.senderEmail && (
                  <a href={`mailto:${msg.senderEmail}`} className="flex items-center gap-1 hover:text-blue-600">
                    <Mail size={12} /> {msg.senderEmail}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}