import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Check, Loader2, LogOut, Moon, PanelLeftClose, PanelLeftOpen, Plus, Search, Send, Shield, Sun, Trash2, User as UserIcon } from 'lucide-react';
import { api, getStoredToken, type ConversationItem, type MessageItem, type UserProfile } from './api';
import DemarrerMenu from './components/DemarrerMenu';
import ScreenSelector from './components/ScreenSelector';
import { MarkdownMessage } from './components/MarkdownMessage';
import { LoginView } from './components/LoginView';
import { AdminModal } from './components/AdminModal';
import { initializeScreenMode } from './utils/screenManager';

function formatShortDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('eaudit_theme') === 'dark');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    initializeScreenMode();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('eaudit_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const loadConversations = useCallback(async () => {
    const res = await api.listConversations();
    setConversations(res.conversations);
    setActiveConvId((prev) => {
      if (prev && res.conversations.some((c) => c.id === prev)) return prev;
      return res.conversations[0]?.id ?? null;
    });
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (!getStoredToken()) {
          // Try cookie-based session if present
          const res = await api.me();
          setUser(res.user);
          await loadConversations();
          return;
        }
        const res = await api.me();
        setUser(res.user);
        await loadConversations();
      } catch {
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };
    void checkAuth();
  }, [loadConversations]);

  useEffect(() => {
    if (!user || !activeConvId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    const fetchMsgs = async () => {
      setLoadingMessages(true);
      try {
        const res = await api.listMessages(activeConvId);
        if (!cancelled) {
          setMessages(res.messages);
        }
      } catch {
        if (!cancelled) setMessages([]);
      } finally {
        if (!cancelled) setLoadingMessages(false);
      }
    };
    void fetchMsgs();
    return () => {
      cancelled = true;
    };
  }, [user, activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.name.toLowerCase().includes(q));
  }, [conversations, searchQuery]);

  const activeConversation = useMemo(() => conversations.find((c) => c.id === activeConvId) ?? null, [conversations, activeConvId]);

  const handleLoginSuccess = async (loggedUser: UserProfile) => {
    setUser(loggedUser);
    setConversations([]);
    setMessages([]);
    setActiveConvId(null);
    await loadConversations();
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setConversations([]);
    setMessages([]);
    setActiveConvId(null);
  };

  const handleNewMission = async () => {
    const res = await api.createConversation('Nouvelle mission');
    setConversations((prev) => [res.conversation, ...prev]);
    setActiveConvId(res.conversation.id);
    setMessages([]);
    textareaRef.current?.focus();
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.deleteConversation(id);
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeConvId === id) {
        setActiveConvId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    setInput('');
    try {
      let targetConvId = activeConvId;
      if (!targetConvId) {
        const created = await api.createConversation('Nouvelle mission');
        targetConvId = created.conversation.id;
        setConversations((prev) => [created.conversation, ...prev]);
        setActiveConvId(targetConvId);
      }

      const optimisticUserMsg: MessageItem = {
        id: `temp_${Date.now()}`,
        conversationId: targetConvId,
        userId: user?.id || '',
        role: 'user',
        content: text,
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, optimisticUserMsg]);

      const res = await api.sendMessage(targetConvId, text);
      setConversations((prev) => prev.map((c) => (c.id === res.conversation.id ? res.conversation : c)).sort((a, b) => b.updatedAt - a.updatedAt));
      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== optimisticUserMsg.id);
        const next = [...withoutTemp, res.userMessage];
        if (res.assistantMessage) next.push(res.assistantMessage);
        return next;
      });
    } catch (err) {
      const errorText = err instanceof Error ? err.message : 'Erreur lors de l’envoi';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          conversationId: activeConvId || '',
          userId: user?.id || '',
          role: 'assistant',
          content: `⚠️ **Erreur :** ${errorText}`,
          createdAt: Date.now(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleInsertCommand = (command: string) => {
    setInput((prev) => (prev.trim() ? `${prev.trim()}\n${command}` : command));
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 30);
  };

  const handleCopyMessage = async (msg: MessageItem) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  if (authChecking) {
    return (
      <div className='h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950'>
        <div className='flex items-center gap-3 text-gray-600 dark:text-gray-300'>
          <Loader2 className='w-5 h-5 animate-spin text-[#7c1d12]' />
          <span className='text-sm font-medium'>Chargement d&apos;E-audit...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginView
        onSuccess={(u) => {
          void handleLoginSuccess(u);
        }}
      />
    );
  }

  return (
    <div className='h-screen w-screen flex overflow-hidden bg-[#f8f9fb] dark:bg-[#0f1117] text-gray-900 dark:text-gray-100'>
      {/* Left Sidebar */}
      {sidebarOpen && (
        <aside className='w-72 flex-shrink-0 flex flex-col bg-white dark:bg-[#14171f] border-r border-gray-200 dark:border-gray-800'>
          <div className='flex items-center justify-between px-4 py-3.5 border-b border-gray-100 dark:border-gray-800'>
            <div className='flex items-center gap-2.5'>
              <img src='/logo.png' alt='E-audit' className='w-9 h-9 rounded-lg object-contain' />
              <div>
                <div className='text-sm font-bold leading-tight text-gray-900 dark:text-white'>E-audit</div>
                <div className='text-[10px] font-semibold tracking-wider text-gray-500 dark:text-gray-400 uppercase'>AUDIT &amp; CONTRÔLE</div>
              </div>
            </div>
            <button type='button' onClick={() => setSidebarOpen(false)} className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800' title='Réduire la barre latérale'>
              <PanelLeftClose className='w-4 h-4' />
            </button>
          </div>

          <div className='p-3 space-y-2.5'>
            <button
              type='button'
              onClick={() => {
                void handleNewMission();
              }}
              className='w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#7c1d12] hover:bg-[#64150c] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer'
            >
              <Plus className='w-4 h-4' />
              <span>Nouvelle mission</span>
            </button>

            <div className='relative'>
              <Search className='w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2' />
              <input type='text' value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder='Rechercher...' className='w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-gray-300 dark:focus:border-gray-600 focus:outline-none text-gray-800 dark:text-gray-100' />
            </div>
          </div>

          <div className='px-4 pt-1 pb-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase'>HISTORIQUE ({filteredConversations.length})</div>

          <div className='flex-1 overflow-y-auto px-2 space-y-1'>
            {filteredConversations.length === 0 ? (
              <div className='px-3 py-6 text-center text-xs text-gray-400'>Aucune mission enregistrée</div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConvId;
                return (
                  <div key={conv.id} onClick={() => setActiveConvId(conv.id)} className={`group flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isActive ? 'bg-[#7c1d12]/10 dark:bg-[#7c1d12]/25 text-[#7c1d12] dark:text-red-200' : 'hover:bg-gray-100 dark:hover:bg-gray-800/70 text-gray-700 dark:text-gray-300'}`}>
                    <div className='min-w-0 flex-1'>
                      <div className='text-xs font-medium truncate'>{conv.name}</div>
                      <div className='text-[11px] text-gray-400 mt-0.5'>
                        {conv.type || 'n8n'} · {formatShortDate(conv.updatedAt)}
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={(e) => {
                        void handleDeleteConversation(conv.id, e);
                      }}
                      className='opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/40 text-gray-400 hover:text-red-600 transition-opacity'
                      title='Supprimer la mission'
                    >
                      <Trash2 className='w-3.5 h-3.5' />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className='p-3 border-t border-gray-200 dark:border-gray-800 space-y-2'>
            <div className='flex items-center justify-between px-2 py-1.5'>
              <div className='flex items-center gap-2.5 min-w-0'>
                <div className='w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/40 text-[#7c1d12] dark:text-red-300 flex items-center justify-center flex-shrink-0'>
                  <UserIcon className='w-4 h-4' />
                </div>
                <div className='min-w-0'>
                  <div className='text-xs font-semibold truncate text-gray-900 dark:text-white'>{user.username}</div>
                  <div className='text-[11px] text-gray-500 dark:text-gray-400'>Espace isolé</div>
                </div>
              </div>
              <div className='flex items-center gap-1'>
                {user.role === 'admin' && (
                  <button type='button' onClick={() => setAdminOpen(true)} className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-[#7c1d12]' title='Administration'>
                    <Shield className='w-4 h-4' />
                  </button>
                )}
                <button type='button' onClick={() => setDarkMode((d) => !d)} className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800' title='Changer de thème'>
                  {darkMode ? <Sun className='w-4 h-4' /> : <Moon className='w-4 h-4' />}
                </button>
              </div>
            </div>

            <button
              type='button'
              onClick={() => {
                void handleLogout();
              }}
              className='w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors cursor-pointer'
            >
              <LogOut className='w-3.5 h-3.5' />
              <span>Se déconnecter</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className='flex-1 flex flex-col min-w-0'>
        {/* Topbar */}
        <header className='h-14 flex-shrink-0 flex items-center justify-between px-4 bg-white dark:bg-[#14171f] border-b border-gray-200 dark:border-gray-800'>
          <div className='flex items-center gap-3 min-w-0'>
            {!sidebarOpen && (
              <button type='button' onClick={() => setSidebarOpen(true)} className='p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800' title='Afficher la barre latérale'>
                <PanelLeftOpen className='w-4 h-4' />
              </button>
            )}
            <img src='/logo.png' alt='E-audit' className='w-7 h-7 rounded-md object-contain' />
            <span className='font-bold text-sm text-gray-900 dark:text-white'>E-audit</span>
            {activeConversation && (
              <div className='hidden sm:flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-gray-700 min-w-0'>
                <span className='text-xs font-medium text-gray-700 dark:text-gray-300 truncate max-w-[260px]'>{activeConversation.name}</span>
                <span className='text-[11px] px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-900/30 text-[#7c1d12] dark:text-red-300 font-medium'>n8n</span>
              </div>
            )}
          </div>

          <div className='flex items-center gap-3'>
            <span className='hidden lg:inline text-xs text-gray-500 dark:text-gray-400'>Automatisez vos activités, d&apos;audit, risque et contrôle</span>
            <ScreenSelector showLabel={false} />
          </div>
        </header>

        {/* Chat Messages */}
        <main className='flex-1 overflow-y-auto px-6 py-6'>
          <div data-widescreen-target='container' className='max-w-4xl mx-auto space-y-6'>
            {loadingMessages ? (
              <div className='flex items-center justify-center py-16 text-gray-500'>
                <Loader2 className='w-5 h-5 animate-spin mr-2 text-[#7c1d12]' />
                <span className='text-sm'>Chargement des échanges...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className='py-16 text-center space-y-4'>
                <div className='w-16 h-16 mx-auto rounded-2xl bg-white dark:bg-gray-800 shadow-md p-2.5 flex items-center justify-center border border-gray-100 dark:border-gray-700'>
                  <img src='/logo.png' alt='E-audit' className='w-full h-full object-contain' />
                </div>
                <h2 className='text-xl font-bold text-gray-900 dark:text-white'>Automatisez vos activités, d&apos;audit, risque et contrôle</h2>
                <p className='text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto'>Sélectionnez une étape ou un test via le menu Démarrer ci-dessous, ou saisissez directement votre commande structurée.</p>
              </div>
            ) : (
              messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className='flex justify-end'>
                      <div className='max-w-2xl rounded-2xl rounded-tr-sm bg-[#7c1d12] text-white px-4 py-3 text-sm whitespace-pre-wrap shadow-sm'>{msg.content}</div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className='flex gap-4 items-start'>
                    <div className='w-8 h-8 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-1 flex-shrink-0 shadow-sm'>
                      <img src='/logo.png' alt='E-audit' className='w-full h-full object-contain' />
                    </div>
                    <div data-widescreen-target='bubble' className='flex-1 min-w-0'>
                      <div data-widescreen-target='bubble-inner' className='bg-white dark:bg-[#181b23] border border-gray-200 dark:border-gray-800 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm'>
                        <MarkdownMessage content={msg.content} />
                        <div className='mt-3 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[11px] text-gray-400'>
                          <span>
                            {formatTime(msg.createdAt)}
                            {msg.metadata?.format ? ` · ${String(msg.metadata.format)}` : ''}
                          </span>
                          <button
                            type='button'
                            onClick={() => {
                              void handleCopyMessage(msg);
                            }}
                            className='inline-flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors cursor-pointer'
                          >
                            {copiedId === msg.id ? <Check className='w-3.5 h-3.5 text-emerald-500' /> : <Copy className='w-3.5 h-3.5' />}
                            <span>{copiedId === msg.id ? 'Copié' : 'Copier'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className='flex gap-4 items-start'>
                <div className='w-8 h-8 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-1 flex-shrink-0 shadow-sm'>
                  <img src='/logo.png' alt='E-audit' className='w-full h-full object-contain' />
                </div>
                <div className='bg-white dark:bg-[#181b23] border border-gray-200 dark:border-gray-800 rounded-2xl px-4 py-3 shadow-sm flex items-center gap-2 text-sm text-gray-500'>
                  <Loader2 className='w-4 h-4 animate-spin text-[#7c1d12]' />
                  <span>Exécution du workflow n8n en cours...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Bottom Composer */}
        <footer className='flex-shrink-0 px-6 pb-4 pt-2 bg-[#f8f9fb] dark:bg-[#0f1117]'>
          <div className='max-w-4xl mx-auto bg-white dark:bg-[#181b23] border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-3'>
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder='Saisissez votre commande d’audit ou sélectionnez via Démarrer... (Entrée pour envoyer)'
              className='w-full resize-none bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none max-h-40'
            />
            <div className='mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2'>
              <div className='flex items-center gap-2'>
                <DemarrerMenu onInsertCommand={handleInsertCommand} disabled={sending} />
              </div>
              <button
                type='button'
                disabled={!input.trim() || sending}
                onClick={() => {
                  void handleSend();
                }}
                className='inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7c1d12] hover:bg-[#64150c] text-white text-sm font-semibold transition-colors disabled:opacity-40 cursor-pointer'
              >
                <Send className='w-3.5 h-3.5' />
                <span>Envoyer</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      <AdminModal isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
};

export default App;
