export interface UserProfile {
  id: string;
  username: string;
  nom?: string;
  prenom?: string;
  email?: string;
  role: 'admin' | 'user';
  status?: string;
  subscriptions?: string[];
  createdAt: number;
}

export interface ConversationItem {
  id: string;
  userId: string;
  name: string;
  type: string;
  createdAt: number;
  updatedAt: number;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: number;
}

const TOKEN_KEY = 'eaudit_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Erreur HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  login: async (identifier: string, password: string) => {
    const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    setStoredToken(res.token);
    return res;
  },
  register: async (payload: { username: string; email?: string; password: string; nom?: string; prenom?: string }) => {
    const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(res.token);
    return res;
  },
  logout: async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken(null);
    }
  },
  me: () => apiFetch<{ user: UserProfile }>('/api/auth/me'),
  listConversations: () => apiFetch<{ conversations: ConversationItem[] }>('/api/conversations'),
  createConversation: (name = 'Nouvelle mission') =>
    apiFetch<{ conversation: ConversationItem }>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ name, type: 'n8n' }),
    }),
  renameConversation: (id: string, name: string) =>
    apiFetch<{ conversation: ConversationItem }>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),
  deleteConversation: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/conversations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  listMessages: (conversationId: string) => apiFetch<{ messages: MessageItem[] }>(`/api/conversations/${encodeURIComponent(conversationId)}/messages`),
  sendMessage: (conversationId: string, content: string) =>
    apiFetch<{ userMessage: MessageItem; assistantMessage: MessageItem | null; conversation: ConversationItem }>(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, executeN8n: true }),
    }),
  adminListUsers: () => apiFetch<{ users: UserProfile[]; registrationMode: string }>('/api/admin/users'),
  adminUpdateUser: (id: string, patch: { role?: 'admin' | 'user'; status?: string }) =>
    apiFetch<{ user: UserProfile }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  adminUpdateSettings: (registrationMode: string) =>
    apiFetch<{ settings: { registrationMode: string } }>('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify({ registrationMode }),
    }),
};
