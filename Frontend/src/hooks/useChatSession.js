import { useEffect, useRef, useState } from 'react';

import { DEFAULT_STATUS, MAX_MESSAGE_LENGTH } from '../constants/chatContent';
import {
    clearConversationId,
    clearMessages,
    loadConversationId,
    loadMessages,
    saveConversationId,
    saveMessages,
} from '../utils/storage';
import { fetchConversationHistory, sendChatMessage, startConversation } from '../services/chatApi';

function mapHistoryMessage(message) {
    return {
        role: message.role === 'model' ? 'assistant' : 'user',
        content: message.parts,
        timestamp: message.timestamp || new Date().toISOString(),
    };
}

export function useChatSession(userId) {
    const [conversationId, setConversationId] = useState(() => loadConversationId(userId));
    const [messages, setMessages] = useState(() => loadMessages(userId));
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(DEFAULT_STATUS);
    const messagesEndRef = useRef(null);
    const requestIdRef = useRef(0);

    useEffect(() => {
        saveConversationId(conversationId, userId);
    }, [conversationId, userId]);

    useEffect(() => {
        saveMessages(messages, userId);
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, userId]);

    useEffect(() => {
        if (!conversationId) {
            return;
        }

        let cancelled = false;

        async function loadConversation() {
            try {
                const data = await fetchConversationHistory(conversationId);

                if (cancelled || !Array.isArray(data.messages)) {
                    return;
                }

                setConversationId(data.conversationId || conversationId);
                setMessages(data.messages.map(mapHistoryMessage));
                setStatus('Loaded saved chat');
            } catch {
                if (!cancelled) {
                    setStatus('Could not load saved chat');
                }
            }
        }

        loadConversation();

        return () => {
            cancelled = true;
        };
    }, [conversationId]);

    async function sendMessage(event) {
        event.preventDefault();

        const trimmed = input.trim();
        if (!trimmed || isLoading) {
            return;
        }

        const requestId = ++requestIdRef.current;
        setIsLoading(true);
        setStatus('Sending message...');
        setInput('');

        const userMessage = {
            role: 'user',
            content: trimmed,
            timestamp: new Date().toISOString(),
        };

        setMessages((current) => [...current, userMessage]);

        try {
            let activeConversationId = conversationId;

            if (!activeConversationId) {
                const conversation = await startConversation();
                if (requestId !== requestIdRef.current) {
                    return;
                }
                activeConversationId = conversation.conversationId;
                setConversationId(activeConversationId);
            }

            const response = await sendChatMessage({
                conversationId: activeConversationId,
                message: trimmed,
            });

            if (requestId !== requestIdRef.current) {
                return;
            }

            setConversationId(response.conversationId);

            setMessages((current) => [
                ...current,
                {
                    role: 'assistant',
                    content: response.reply,
                    timestamp: new Date().toISOString(),
                },
            ]);
            setStatus('Ready');
        } catch (error) {
            if (requestId !== requestIdRef.current) {
                return;
            }

            setMessages((current) => [
                ...current,
                {
                    role: 'assistant',
                    content: error.message || 'Something went wrong while sending the message.',
                    timestamp: new Date().toISOString(),
                    isError: true,
                },
            ]);
            setStatus('Error sending message');
        } finally {
            if (requestId === requestIdRef.current) {
                setIsLoading(false);
            }
        }
    }

    function resetChat() {
        requestIdRef.current += 1;
        setIsLoading(false);
        setConversationId('');
        setMessages([]);
        setInput('');
        setStatus(DEFAULT_STATUS);
        clearConversationId(userId);
        clearMessages(userId);
    }

    return {
        conversationId,
        input,
        isLoading,
        messages,
        messagesEndRef,
        resetChat,
        sendMessage,
        setInput,
        status,
    };
}