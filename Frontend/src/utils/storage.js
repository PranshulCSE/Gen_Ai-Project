export const STORAGE_KEYS = {
    authToken: 'gen-ai.authToken',
    conversationId: 'gen-ai.conversationId',
    messages: 'gen-ai.messages',
};

function accountStorageKey(key, userId) {
    return `${key}:${userId}`;
}

function readStorage(key, fallback) {
    if (typeof window === 'undefined') {
        return fallback;
    }

    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) {
            return fallback;
        }

        return JSON.parse(raw);
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    if (typeof window === 'undefined') {
        return;
    }

    window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadAuthToken() {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.localStorage.getItem(STORAGE_KEYS.authToken);
}

export function saveAuthToken(token) {
    window.localStorage.setItem(STORAGE_KEYS.authToken, token);
}

export function clearAuthToken() {
    window.localStorage.removeItem(STORAGE_KEYS.authToken);
}

export function loadConversationId(userId) {
    if (typeof window === 'undefined') {
        return '';
    }

    return window.localStorage.getItem(accountStorageKey(STORAGE_KEYS.conversationId, userId)) || '';
}

export function loadMessages(userId) {
    const messages = readStorage(accountStorageKey(STORAGE_KEYS.messages, userId), []);
    return Array.isArray(messages) ? messages : [];
}

export function saveConversationId(conversationId, userId) {
    if (!conversationId) {
        clearConversationId(userId);
        return;
    }

    if (typeof window === 'undefined') {
        return;
    }

    window.localStorage.setItem(accountStorageKey(STORAGE_KEYS.conversationId, userId), conversationId);
}

export function clearConversationId(userId) {
    if (typeof window === 'undefined') {
        return;
    }

    window.localStorage.removeItem(accountStorageKey(STORAGE_KEYS.conversationId, userId));
}

export function saveMessages(messages, userId) {
    writeStorage(accountStorageKey(STORAGE_KEYS.messages, userId), messages);
}

export function clearMessages(userId) {
    if (typeof window === 'undefined') {
        return;
    }

    window.localStorage.removeItem(accountStorageKey(STORAGE_KEYS.messages, userId));
}