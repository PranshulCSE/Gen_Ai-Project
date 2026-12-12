import { requestJson } from './api';

export function startConversation() {
    return requestJson('/chat/start', { method: 'POST' });
}

export function sendChatMessage({ conversationId, message }) {
    return requestJson('/chat/message', {
        method: 'POST',
        body: JSON.stringify({ conversationId, message }),
    });
}

export function fetchConversationHistory(conversationId) {
    return requestJson(`/chat/history/${encodeURIComponent(conversationId)}`);
}

export function deleteConversation(conversationId) {
    return requestJson(`/chat/${encodeURIComponent(conversationId)}`, { method: 'DELETE' });
}