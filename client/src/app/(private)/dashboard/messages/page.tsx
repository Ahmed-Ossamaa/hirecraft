import { Suspense } from "react";
import { MessageScope } from "@/shared/i18n/MessageScope";
import { privateMetadata } from "@/shared/i18n/private-metadata";
import { MessagesInbox } from "@/features/messages/components/MessagesInbox";
import { MessagesLoading } from "@/features/messages/components/MessagesLoading";

export function generateMetadata() {
  return privateMetadata("messages");
}

export default function MessagesPage() {
  return (
    <MessageScope scope="messages">
      <Suspense fallback={<MessagesLoading />}>
        <MessagesInbox />
      </Suspense>
    </MessageScope>
  );
}
