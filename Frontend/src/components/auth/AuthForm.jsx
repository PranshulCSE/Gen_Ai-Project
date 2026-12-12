import { useState } from 'react';

import { login, register } from '../../services/authApi';

export default function AuthForm({ onAuthenticated }) {
    const [mode, setMode] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isRegistering = mode === 'register';

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const session = isRegistering
                ? await register(email, password)
                : await login(email, password);
            onAuthenticated(session);
        } catch (requestError) {
            setError(requestError.message || 'Authentication failed');
        } finally {
            setIsSubmitting(false);
        }
    }

    function changeMode(nextMode) {
        setMode(nextMode);
        setError('');
    }

    return (
        <main className="app-shell">
            <section className="auth-card" aria-labelledby="auth-title">
                <p className="eyebrow">Gen AI Chat</p>
                <h1 id="auth-title">{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
                <p className="subtle">Sign in to keep your conversations private.</p>

                <div className="auth-tabs" role="group" aria-label="Account action">
                    <button
                        type="button"
                        aria-pressed={!isRegistering}
                        onClick={() => changeMode('login')}
                    >
                        Sign in
                    </button>
                    <button
                        type="button"
                        aria-pressed={isRegistering}
                        onClick={() => changeMode('register')}
                    >
                        Create account
                    </button>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label htmlFor="account-email">Email</label>
                    <input
                        id="account-email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                    <label htmlFor="account-password">Password</label>
                    <input
                        id="account-password"
                        type="password"
                        autoComplete={isRegistering ? 'new-password' : 'current-password'}
                        minLength={isRegistering ? 10 : undefined}
                        maxLength={72}
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                    {isRegistering && <p className="hint">Use at least 10 characters.</p>}
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <button type="submit" className="send-button" disabled={isSubmitting}>
                        {isSubmitting ? 'Please wait...' : isRegistering ? 'Create account' : 'Sign in'}
                    </button>
                </form>
            </section>
        </main>
    );
}
