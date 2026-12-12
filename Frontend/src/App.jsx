import { useEffect, useState } from 'react';

import AuthForm from './components/auth/AuthForm';
import ChatComposer from './components/chat/ChatComposer';
import ChatHeader from './components/chat/ChatHeader';
import ChatMessageList from './components/chat/ChatMessageList';
import { useChatSession } from './hooks/useChatSession';
import { getCurrentUser } from './services/authApi';
import { clearAuthToken, loadAuthToken, saveAuthToken } from './utils/storage';

export default function App() {
    const [user, setUser] = useState(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    useEffect(() => {
        let cancelled = false;
        const token = loadAuthToken();

        if (!token) {
            setIsCheckingAuth(false);
            return () => {
                cancelled = true;
            };
        }

        getCurrentUser()
            .then(({ user: currentUser }) => {
                if (!cancelled) {
                    setUser(currentUser);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    clearAuthToken();
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsCheckingAuth(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    function handleAuthenticated(session) {
        saveAuthToken(session.token);
        setUser(session.user);
    }

    function handleLogout() {
        clearAuthToken();
        setUser(null);
    }

    if (isCheckingAuth) {
        return <main className="app-shell"><p role="status">Checking your account...</p></main>;
    }

    if (!user) {
        return <AuthForm onAuthenticated={handleAuthenticated} />;
    }

    return <ChatWorkspace user={user} onLogout={handleLogout} />;
}

function ChatWorkspace({ user, onLogout }) {
    const {
        conversationId,
        messages,
        input,
        isLoading,
        messagesEndRef,
        resetChat,
        sendMessage,
        setInput,
        status,
    } = useChatSession(user.id);

    return (
        <main className="app-shell">
            <section className="chat-card">
                <ChatHeader
                    status={status}
                    isLoading={isLoading}
                    email={user.email}
                    onNewChat={resetChat}
                    onLogout={onLogout}
                />
                <ChatMessageList
                    messages={messages}
                    messagesEndRef={messagesEndRef}
                    onPromptSelect={setInput}
                />
                <ChatComposer
                    input={input}
                    isLoading={isLoading}
                    hasConversation={Boolean(conversationId)}
                    onInputChange={setInput}
                    onSubmit={sendMessage}
                />
            </section>
        </main>
    );
}