import { APP_COPY } from '../../constants/chatContent';

export default function ChatHeader({ status, isLoading, onNewChat, onLogout, email }) {
    return (
        <header className="chat-header">
            <div>
                <p className="eyebrow">{APP_COPY.eyebrow}</p>
                <h1>{APP_COPY.title}</h1>
                <p className="subtle">{APP_COPY.subtitle}</p>
            </div>
            <div className="header-actions">
                <span className={`status-badge ${isLoading ? 'pending' : 'idle'}`}>{status}</span>
                <span className="account-email">{email}</span>
                <button type="button" className="ghost-button" onClick={onNewChat}>
                    New chat
                </button>
                <button type="button" className="ghost-button" onClick={onLogout}>
                    Sign out
                </button>
            </div>
        </header>
    );
}