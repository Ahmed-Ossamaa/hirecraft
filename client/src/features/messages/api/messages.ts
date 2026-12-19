import {
  findConversations,
  findConversation,
  resolve,
  hasUnread,
  findMessages,
  sendDirect,
  sendCompany,
  reply,
  markRead,
} from "@/shared/api/generated/messages/messages";

export type { MessageDto as Message } from "@/shared/api/generated/model/messageDto";
export type { MessageConversationDto as MessageConversation } from "@/shared/api/generated/model/messageConversationDto";
export type { MessageParticipantDto as MessageParticipant } from "@/shared/api/generated/model/messageParticipantDto";
export type MessageTarget =
  { recipientId: string } | { companyId: string; candidateId: string };

export const getMessageConversations = (
  page = 1,
  search = "",
  signal?: AbortSignal,
) =>
  findConversations(
    { page, limit: 20, search: search || undefined },
    undefined,
    signal,
  );
export const getMessageConversation = (id: string, signal?: AbortSignal) =>
  findConversation(id, undefined, signal);
export const resolveMessageConversation = (
  target: MessageTarget,
  signal?: AbortSignal,
) => resolve(target, undefined, signal);
export const getHasUnreadMessages = (signal?: AbortSignal) =>
  hasUnread(undefined, signal);
export const getConversationMessages = (
  id: string,
  cursor?: string,
  direction: "older" | "newer" = "older",
  signal?: AbortSignal,
) => findMessages(id, { limit: 50, cursor, direction }, undefined, signal);
export const startDirectMessage = (recipientId: string, body: string) =>
  sendDirect({ recipientId, body });
export const startCompanyMessage = (
  companyId: string,
  candidateId: string,
  body: string,
) => sendCompany({ companyId, candidateId, body });
export const replyToConversation = (
  id: string,
  body: string,
  lastSeenMessageId?: string,
) => reply(id, { body, lastSeenMessageId });
export const markConversationRead = (id: string, lastSeenMessageId: string) =>
  markRead(id, { lastSeenMessageId });
