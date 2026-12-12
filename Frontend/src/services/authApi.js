import { requestJson } from './api';

export function register(email, password) {
    return requestJson('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
}

export function login(email, password) {
    return requestJson('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
}

export function getCurrentUser() {
    return requestJson('/auth/me');
}
