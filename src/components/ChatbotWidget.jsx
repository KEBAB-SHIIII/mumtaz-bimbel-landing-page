import React, { useState, useRef, useEffect } from 'react';
import {
  askMumtazAssistant,
  ADMIN_WHATSAPP_URL,
  MAX_MESSAGE_LENGTH,
} from '../services/assistantApi';

const CHAT_HISTORY_STORAGE_KEY = 'mumtaz_assistant_chat_history';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Halo Ayah/Bunda! Saya Asisten Resmi Bimbel Mumtaz Sampit. Ada yang bisa dibantu seputar program les privat, cara daftar, jadwal, atau Portal Orang Tua?',
  actionLabel: null,
  actionUrl: null,
  isError: false,
};

const QUICK_REPLIES = [
  'Program les privat apa saja yang tersedia?',
  'Bagaimana cara daftar dan sistem pembayarannya?',
  'Berapa durasi 1 sesi dan jam operasionalnya?',
  'Bagaimana cara menghubungi Admin Bimbel Mumtaz?',
];

function loadChatHistory() {
  try {
    const raw = window.sessionStorage.getItem(CHAT_HISTORY_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [WELCOME_MESSAGE];
    }
    const sanitized = parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.text === 'string'
    );
    if (sanitized.length === 0) return [WELCOME_MESSAGE];
    if (sanitized[0].id !== WELCOME_MESSAGE.id) {
      return [WELCOME_MESSAGE, ...sanitized];
    }
    return sanitized;
  } catch {
    return [WELCOME_MESSAGE];
  }
}

function saveChatHistory(messages) {
  try {
    if (!Array.isArray(messages) || messages.length <= 1) {
      window.sessionStorage.removeItem(CHAT_HISTORY_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(CHAT_HISTORY_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // Abaikan jika sessionStorage tidak tersedia atau penuh
  }
}

function clearChatHistory() {
  try {
    window.sessionStorage.removeItem(CHAT_HISTORY_STORAGE_KEY);
  } catch {
    // Abaikan error sessionStorage
  }
}

function getInternalSectionId(rawUrl) {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('#')) {
    return rawUrl.slice(1) || null;
  }
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    const isCurrentOrigin = parsed.origin === window.location.origin;
    const isLandingDomain =
      parsed.hostname === 'www.mumtazbimbel.web.id' ||
      parsed.hostname === 'mumtazbimbel.web.id';
    if ((isCurrentOrigin || isLandingDomain) && parsed.hash) {
      return parsed.hash.slice(1) || null;
    }
  } catch {
    return null;
  }
  return null;
}

function ChatbotLogoIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v3" />
      <circle cx="12" cy="2.5" r="1.1" fill="currentColor" stroke="none" />
      <rect x="4" y="6" width="16" height="13" rx="4" />
      <path d="M2 11v3M22 11v3" />
      <circle cx="9.2" cy="11.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="11.5" r="1.2" fill="currentColor" stroke="none" />
      <path d="M9.5 15.2c.8.8 4.2.8 5 0" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="chatbot-cta-ext-icon"
      aria-hidden="true"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLauncherExpanded, setIsLauncherExpanded] = useState(false);
  const [messages, setMessages] = useState(loadChatHistory);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mobilePopupStyle, setMobilePopupStyle] = useState(undefined);

  const messagesContainerRef = useRef(null);
  const dialogRef = useRef(null);
  const textareaRef = useRef(null);
  const launcherRef = useRef(null);
  const requestAbortRef = useRef(null);
  const wasOpenRef = useRef(false);
  const msgCounterRef = useRef(1);

  const nextId = (prefix) => {
    msgCounterRef.current += 1;
    return `${prefix}-${Date.now()}-${msgCounterRef.current}`;
  };

  // Simpan riwayat percakapan ke sessionStorage (tanpa menyimpan status loading)
  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  // Auto-scroll ke pesan terbaru hanya di dalam area percakapan
  useEffect(() => {
    if (!isOpen) return;
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Pindahkan fokus ke dialog saat dibuka, kembalikan ke launcher setelah dialog ditutup, dan dukung Escape
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      dialogRef.current?.focus({ preventScroll: true });
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setIsOpen(false);
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      launcherRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isLauncherExpanded) return;
    const handleOutside = (e) => {
      if (launcherRef.current && !launcherRef.current.contains(e.target)) {
        setIsLauncherExpanded(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [isLauncherExpanded]);

  const canHoverFine = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleLauncherClick = () => {
    if (!isOpen && !canHoverFine() && !isLauncherExpanded) {
      setIsLauncherExpanded(true);
      return;
    }
    setIsLauncherExpanded(false);
    setIsOpen((prev) => !prev);
  };

  // Batalkan request aktif jika komponen unmount
  useEffect(() => {
    return () => {
      requestAbortRef.current?.abort();
    };
  }, []);

  // Fallback auto-height JS hanya jika browser belum mendukung CSS field-sizing: content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')) {
      el.style.height = '';
      el.style.overflowY = el.scrollHeight > 96 ? 'auto' : 'hidden';
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
    el.style.overflowY = el.scrollHeight > 96 ? 'auto' : 'hidden';
  }, [input, isOpen]);

  const triggerAssistantReply = async (promptText) => {
    requestAbortRef.current?.abort();
    const controller = new AbortController();
    requestAbortRef.current = controller;

    setIsLoading(true);

    try {
      const data = await askMumtazAssistant(promptText, controller.signal);
      if (controller.signal.aborted) return;

      const answerText =
        typeof data?.answer === 'string' && data.answer.trim()
          ? data.answer
          : 'Maaf Ayah/Bunda, respons dari asisten belum dapat ditampilkan. Silakan hubungi Admin via WhatsApp.';

      const actionLabel =
        typeof data?.action_label === 'string' && data.action_label.trim()
          ? data.action_label.trim()
          : null;
      const actionUrl =
        typeof data?.action_url === 'string' && data.action_url.trim()
          ? data.action_url.trim()
          : null;

      setMessages((prev) => [
        ...prev,
        {
          id: nextId('assistant'),
          role: 'assistant',
          text: answerText,
          status: data?.status || 'answered',
          actionLabel: actionLabel && actionUrl ? actionLabel : null,
          actionUrl: actionLabel && actionUrl ? actionUrl : null,
          isError: false,
        },
      ]);
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }

      const friendlyMessage =
        error instanceof Error && error.message
          ? error.message
          : 'Maaf Ayah/Bunda, asisten sedang mengalami kendala memproses permintaan Anda. Silakan coba kirim ulang atau hubungi Admin kami langsung melalui WhatsApp.';

      setMessages((prev) => [
        ...prev,
        {
          id: nextId('assistant-error'),
          role: 'assistant',
          text: friendlyMessage,
          actionLabel: 'Hubungi Admin via WhatsApp',
          actionUrl: ADMIN_WHATSAPP_URL,
          isError: true,
        },
      ]);
    } finally {
      if (requestAbortRef.current === controller) {
        requestAbortRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleSend = (rawText) => {
    if (isLoading) return;
    const trimmed = String(rawText ?? '').trim();
    if (!trimmed || trimmed.length > MAX_MESSAGE_LENGTH) return;

    const userMsg = {
      id: nextId('user'),
      role: 'user',
      text: trimmed,
      actionLabel: null,
      actionUrl: null,
      isError: false,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    triggerAssistantReply(trimmed);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSend(input);
  };

  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Tangani IME di Chrome/Firefox dan bug urutan event Safari (keyCode 229)
      if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) {
        return;
      }
      handleSend(input);
    }
  };

  const handleReset = () => {
    if (requestAbortRef.current) {
      requestAbortRef.current.abort();
      requestAbortRef.current = null;
    }
    setIsLoading(false);
    setInput('');
    clearChatHistory();
    setMessages([WELCOME_MESSAGE]);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  const lastUserPrompt = lastUserMessage ? lastUserMessage.text : '';

  const handleRetry = () => {
    if (isLoading || !lastUserPrompt) return;
    triggerAssistantReply(lastUserPrompt);
  };

  const handleInternalCta = (e, href) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  // Sesuaikan posisi & tinggi popup terhadap visualViewport pada iOS/mobile saat keyboard aktif
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') {
      setMobilePopupStyle(undefined);
      return;
    }

    const updateViewportLayout = () => {
      if (window.innerWidth >= 640) {
        setMobilePopupStyle(undefined);
        return;
      }

      const vv = window.visualViewport;
      const vpWidth = vv ? vv.width : window.innerWidth;
      const vpHeight = vv ? vv.height : window.innerHeight;
      const vpTop = vv ? vv.offsetTop : 0;
      const vpLeft = vv ? vv.offsetLeft : 0;
      const isKeyboardOpen = vv ? vv.height < window.innerHeight - 100 : false;

      const availableHeight = Math.max(240, Math.floor(vpHeight - 16));
      const targetHeight = isKeyboardOpen
        ? availableHeight
        : Math.min(Math.round(vpHeight * 0.78), availableHeight);
      const bottomGap = isKeyboardOpen ? 8 : 12;
      const topPos = Math.max(
        Math.round(vpTop + 8),
        Math.round(vpTop + vpHeight - targetHeight - bottomGap)
      );

      setMobilePopupStyle({
        left: `${Math.round(vpLeft + 10)}px`,
        right: 'auto',
        width: `${Math.max(260, Math.round(vpWidth - 20))}px`,
        height: `${targetHeight}px`,
        maxHeight: `${availableHeight}px`,
        top: `${topPos}px`,
        bottom: 'auto',
      });

      if (isKeyboardOpen && messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop =
          messagesContainerRef.current.scrollHeight;
      }
    };

    updateViewportLayout();
    const vv = window.visualViewport;
    window.addEventListener('resize', updateViewportLayout);
    vv?.addEventListener('resize', updateViewportLayout);
    vv?.addEventListener('scroll', updateViewportLayout);

    return () => {
      window.removeEventListener('resize', updateViewportLayout);
      vv?.removeEventListener('resize', updateViewportLayout);
      vv?.removeEventListener('scroll', updateViewportLayout);
    };
  }, [isOpen]);

  const isSendDisabled =
    isLoading || input.trim().length === 0 || input.length > MAX_MESSAGE_LENGTH;

  return (
    <div className="chatbot-root">
      {/* Popup Percakapan */}
      {isOpen && (
        <section
          ref={dialogRef}
          id="mumtaz-chatbot-dialog"
          className="chatbot-popup"
          style={mobilePopupStyle}
          role="dialog"
          aria-labelledby="mumtaz-chatbot-title"
          aria-modal="false"
          tabIndex={-1}
        >
          {/* Header */}
          <header className="chatbot-header">
            <div className="chatbot-header-brand">
              <div className="chatbot-brand-logo" aria-hidden="true">
                <img
                  src={`${import.meta.env.BASE_URL}assets/images/logo-mumtaz.png`}
                  alt=""
                  width="30"
                  height="30"
                  decoding="async"
                />
              </div>
              <h2 id="mumtaz-chatbot-title" className="chatbot-title">Asisten Bimbel Mumtaz</h2>
            </div>

            <div className="chatbot-header-actions">
              <button
                type="button"
                className="chatbot-header-btn"
                onClick={handleReset}
                aria-label="Reset percakapan"
                title="Reset percakapan"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
                <span>Reset</span>
              </button>
              <button
                type="button"
                className="chatbot-header-icon-btn"
                onClick={handleClose}
                aria-label="Tutup asisten chat"
                title="Tutup"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </header>

          {/* Area Percakapan */}
          <div ref={messagesContainerRef} className="chatbot-messages">
            <div
              className="chatbot-msg-stream"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <React.Fragment key={msg.id}>
                  <div
                    className={`chatbot-msg-row ${isUser ? 'is-user' : 'is-assistant'}`}
                  >
                    <div className={`chatbot-bubble-wrap ${isUser ? 'is-user' : 'is-assistant'}`}>
                      {!isUser && (
                        <div className="chatbot-msg-avatar" aria-hidden="true">
                          <ChatbotLogoIcon size={14} />
                        </div>
                      )}
                      <div
                        className={`chatbot-bubble ${
                          isUser
                            ? 'chatbot-bubble-user'
                            : msg.isError
                            ? 'chatbot-bubble-error'
                            : 'chatbot-bubble-assistant'
                        }`}
                      >
                        {msg.isError && (
                          <div className="chatbot-error-badge">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span>Terjadi kendala sementara</span>
                          </div>
                        )}
                        <p className="chatbot-bubble-text">{msg.text}</p>
                      </div>
                    </div>

                    {/* Tombol Aksi CTA dinamis berdasarkan action_label dan action_url */}
                    {!isUser && (msg.isError || (msg.actionLabel && msg.actionUrl)) && (() => {
                      const internalSectionId =
                        !msg.isError && msg.actionUrl
                          ? getInternalSectionId(msg.actionUrl)
                          : null;
                      const canScrollInternal = Boolean(
                        internalSectionId &&
                          typeof document !== 'undefined' &&
                          document.getElementById(internalSectionId)
                      );

                      return (
                        <div className="chatbot-cta-group">
                          {msg.isError && lastUserPrompt && (
                            <button
                              type="button"
                              className="chatbot-cta-btn chatbot-cta-retry"
                              onClick={handleRetry}
                              disabled={isLoading}
                            >
                              Coba Lagi
                            </button>
                          )}
                          {msg.actionLabel && msg.actionUrl && (
                            canScrollInternal ? (
                              <a
                                href={`#${internalSectionId}`}
                                onClick={(e) => handleInternalCta(e, `#${internalSectionId}`)}
                                className="chatbot-cta-btn chatbot-cta-primary"
                              >
                                <span>{msg.actionLabel}</span>
                              </a>
                            ) : (
                              <a
                                href={msg.actionUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="chatbot-cta-btn chatbot-cta-secondary"
                              >
                                <span>{msg.actionLabel}</span>
                                <ExternalLinkIcon />
                              </a>
                            )
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Lima Quick Reply tetap berada di bawah pesan sambutan dan dapat digunakan ulang */}
                  {msg.id === WELCOME_MESSAGE.id && (
                    <div className="chatbot-quick-replies" aria-label="Pertanyaan cepat">
                      <span className="chatbot-quick-label">Pilih pertanyaan cepat</span>
                      <div className="chatbot-quick-list">
                        {QUICK_REPLIES.map((qr) => (
                          <button
                            key={qr}
                            type="button"
                            className="chatbot-quick-chip"
                            onClick={() => handleSend(qr)}
                            disabled={isLoading}
                          >
                            <span>{qr}</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="chatbot-quick-arrow" aria-hidden="true">
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
            </div>

            {/* Indikator Mengetik (status terpisah agar tidak membanjiri live log) */}
            {isLoading && (
              <div className="chatbot-msg-row is-assistant" role="status" aria-label="Asisten sedang mengetik">
                <div className="chatbot-bubble-wrap is-assistant">
                  <div className="chatbot-msg-avatar" aria-hidden="true">
                    <ChatbotLogoIcon size={14} />
                  </div>
                  <div className="chatbot-typing-bubble">
                    <span className="chatbot-typing-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span className="chatbot-typing-text">Asisten sedang mengetik...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Kolom Input & Tombol Kirim */}
          <form className="chatbot-footer" onSubmit={handleFormSubmit}>
            <div className="chatbot-input-box">
              <label htmlFor="mumtaz-chat-input" className="chatbot-sr-only">
                Tulis pertanyaan untuk Asisten Bimbel Mumtaz
              </label>
              <textarea
                ref={textareaRef}
                id="mumtaz-chat-input"
                className="chatbot-textarea"
                rows={1}
                maxLength={MAX_MESSAGE_LENGTH}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Tanyakan program, pendaftaran, jadwal, atau Portal Orang Tua..."
              />
              <div className="chatbot-input-bar">
                <span
                  className={`chatbot-char-counter ${
                    input.length >= MAX_MESSAGE_LENGTH ? 'is-limit' : ''
                  }`}
                >
                  {input.length}/{MAX_MESSAGE_LENGTH}
                </span>
                <button
                  type="submit"
                  className="chatbot-send-btn"
                  disabled={isSendDisabled}
                  aria-label="Kirim pesan"
                  title="Kirim pesan"
                >
                  <span>Kirim</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Floating Launcher Button (di atas tombol WhatsApp agar tidak bertabrakan) */}
      <button
        ref={launcherRef}
        type="button"
        className={`chatbot-launcher ${isLauncherExpanded ? 'is-expanded' : ''} ${isOpen ? 'is-hidden' : ''}`}
        onClick={handleLauncherClick}
        onMouseEnter={() => {
          if (canHoverFine()) setIsLauncherExpanded(true);
        }}
        onMouseLeave={() => {
          if (canHoverFine()) setIsLauncherExpanded(false);
        }}
        aria-expanded={isOpen}
        aria-controls="mumtaz-chatbot-dialog"
        aria-label={isOpen ? 'Tutup Asisten Bimbel Mumtaz' : 'Buka Asisten Bimbel Mumtaz'}
      >
        <span className="chatbot-launcher-label">Asisten Mumtaz</span>
        <span className="chatbot-launcher-icon" aria-hidden="true">
          {isOpen ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <ChatbotLogoIcon size={18} />
          )}
        </span>
      </button>
    </div>
  );
}
