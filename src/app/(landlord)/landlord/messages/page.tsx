"use client";

import { useMessages } from "@/features/messaging/hooks/useMessages";
import { MessageThread } from "@/features/messaging/components/MessageThread";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";

export default function LandlordMessagesPage() {
  const { messages, loading, unreadCount, refresh } = useMessages();

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader
        title="Messages"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
      />
      {loading ? <LoadingState /> : <MessageThread messages={messages} onRefresh={refresh} />}
    </div>
  );
}