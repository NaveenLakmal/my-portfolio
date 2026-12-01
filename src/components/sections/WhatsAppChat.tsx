import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCheck,
  MoreVertical,
  Paperclip,
  Phone,
  RotateCcw,
  SendHorizontal,
  Smile,
  Video,
} from 'lucide-react';
import profileData from '../../data/profile.json';
import FallbackImage from '../common/FallbackImage';
import {
  appendVisitorMessage,
  createInitialMessages,
  shouldShowMessageTail,
  type ChatMessage,
} from '../../utils/whatsappChatLogic';

export default function WhatsAppChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    createInitialMessages(),
  );
  const [draft, setDraft] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const container = scrollAreaRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages.length]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = appendVisitorMessage(messages, draft);
    if (!result.sent) {
      inputRef.current?.focus();
      return;
    }
    setMessages(result.messages);
    setDraft('');
    inputRef.current?.focus();
  };

  const handleResetChat = () => {
    setMessages(createInitialMessages());
    setDraft('');
    setMenuOpen(false);
  };

  const hasText = draft.trim().length > 0;

  return (
    <div
      id="whatsapp-chat"
      data-testid="whatsapp-chat-frame"
      className="w-full max-w-[385px] mx-auto lg:mx-0 rounded-[30px] p-[3px] bg-gradient-to-b from-white/16 via-white/8 to-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.68)]"
    >
      <div className="rounded-[27px] overflow-hidden bg-[#0B141A] flex flex-col h-[540px] sm:h-[578px]">
        {/* WhatsApp Mobile Header */}
        <div className="relative z-20 bg-[#0B141A] border-b border-white/[0.06] px-1.5 sm:px-2.5 py-2.5 flex items-center justify-between gap-1 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              aria-label="Focus message input"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[#E9EDEF] hover:bg-white/8 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-[18px] h-[18px] sm:w-5 sm:h-5" aria-hidden="true" />
            </button>

            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shrink-0 bg-[#1F2C34] ring-1 ring-white/10">
              <FallbackImage
                src={profileData.portraitImage}
                alt={profileData.name}
                fallbackTitle={profileData.shortName}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 pl-0.5">
              <p className="text-[14px] sm:text-[16px] font-medium text-[#E9EDEF] leading-tight whitespace-nowrap truncate">
                {profileData.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0 sm:gap-0.5 shrink-0">
            <button
              type="button"
              aria-label="Video call"
              onClick={() => inputRef.current?.focus()}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#E9EDEF] hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Video className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Voice call"
              onClick={() => inputRef.current?.focus()}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#E9EDEF] hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Phone className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
            </button>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-label="More chat options"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#E9EDEF] hover:bg-white/8 transition-colors cursor-pointer"
              >
                <MoreVertical className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px]" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-1 top-10 w-40 rounded-xl bg-[#1F2C34] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.55)] py-1.5 z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleResetChat}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#E9EDEF] hover:bg-white/8 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#8696A0]" aria-hidden="true" />
                    <span>Clear conversation</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* WhatsApp Wallpaper Canvas: Messages + Floating Composer */}
        <div className="flex-1 min-h-0 flex flex-col whatsapp-doodle-bg">
          {/* Scrollable Message Thread */}
          <div
            ref={scrollAreaRef}
            role="log"
            aria-live="polite"
            aria-label={`WhatsApp chat conversation with ${profileData.name}`}
            data-testid="whatsapp-message-list"
            className="flex-1 overflow-y-auto whatsapp-scroll px-3.5 pt-3 pb-2 flex flex-col"
          >
            <div className="self-center mb-3.5 rounded-lg bg-[#182229]/95 px-3 py-1 text-[11px] font-medium text-[#8696A0] shadow-sm select-none">
              Today
            </div>

            {messages.map((message, index) => {
              const isOutgoing = message.sender === 'visitor';
              const showTail = shouldShowMessageTail(messages, index);
              const spacingClass =
                index === 0
                  ? ''
                  : showTail
                    ? 'mt-2.5'
                    : 'mt-1';

              return (
                <div
                  key={message.id}
                  data-sender={message.sender}
                  className={`relative max-w-[84%] ${
                    isOutgoing ? 'self-end' : 'self-start'
                  } ${spacingClass}`}
                >
                  {/* Authentic WhatsApp corner bubble tail */}
                  {showTail && !isOutgoing && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 8 13"
                      width="8"
                      height="13"
                      className="absolute -left-[7px] top-0 fill-[#1F2C34]"
                    >
                      <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
                    </svg>
                  )}

                  {showTail && isOutgoing && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 8 13"
                      width="8"
                      height="13"
                      className="absolute -right-[7px] top-0 fill-[#144D37]"
                    >
                      <path d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
                    </svg>
                  )}

                  <div
                    className={`relative px-3 py-1.5 text-[14.5px] leading-[1.36] shadow-[0_1px_1px_rgba(0,0,0,0.28)] flex flex-wrap items-end gap-x-2.5 gap-y-0.5 ${
                      isOutgoing
                        ? `bg-[#144D37] text-[#E9EDEF] ${
                            showTail
                              ? 'rounded-[12px] rounded-tr-none'
                              : 'rounded-[12px]'
                          }`
                        : `bg-[#1F2C34] text-[#E9EDEF] ${
                            showTail
                              ? 'rounded-[12px] rounded-tl-none'
                              : 'rounded-[12px]'
                          }`
                    }`}
                  >
                    <span className="whitespace-pre-wrap break-words max-w-full">
                      {message.text}
                    </span>
                    <span
                      className={`ml-auto inline-flex items-center gap-1 pt-0.5 text-[10.5px] leading-none shrink-0 select-none ${
                        isOutgoing ? 'text-[#9AB7AB]' : 'text-[#8696A0]'
                      }`}
                    >
                      <span>{message.timestamp}</span>
                      {isOutgoing && (
                        <CheckCheck
                          className="w-[15px] h-[15px] text-[#53BDEB] shrink-0"
                          aria-label="Read"
                        />
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* WhatsApp Bottom Message Composer */}
          <form
            onSubmit={handleSubmit}
            className="px-2 pb-2.5 pt-1.5 flex items-center gap-1.5 shrink-0"
          >
            <div className="flex-1 min-w-0 flex items-center gap-2 rounded-full bg-[#1F2C34] px-3 py-1.5 min-h-[44px] shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
              <Smile
                className="w-[21px] h-[21px] text-[#8696A0] shrink-0"
                aria-hidden="true"
              />

              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Message"
                aria-label={`Message ${profileData.name}`}
                autoComplete="off"
                className="w-full min-w-0 bg-transparent text-[15px] text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none py-1"
              />

              <Paperclip
                className="w-[19px] h-[19px] text-[#8696A0] shrink-0 -rotate-45"
                aria-hidden="true"
              />

              {!hasText && (
                <Camera
                  className="w-[19px] h-[19px] text-[#8696A0] shrink-0"
                  aria-hidden="true"
                />
              )}
            </div>

            <button
              type="submit"
              aria-label="Send message"
              className="w-11 h-11 rounded-full bg-[#21C063] hover:bg-[#25D366] active:scale-95 text-[#0B141A] flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.4)] transition-all cursor-pointer"
            >
              <SendHorizontal
                className="w-5 h-5 translate-x-[1px] fill-current"
                aria-hidden="true"
              />
            </button>
          </form>
        </div>

        {/* Subtle Android Navigation Bar matching reference screenshot */}
        <div
          aria-hidden="true"
          className="bg-[#0B141A] border-t border-white/[0.05] px-14 py-2.5 flex items-center justify-between shrink-0 text-white/55"
        >
          <span className="flex flex-col gap-[3px] w-3.5">
            <span className="block h-[1.5px] w-full bg-current rounded-full" />
            <span className="block h-[1.5px] w-full bg-current rounded-full" />
            <span className="block h-[1.5px] w-full bg-current rounded-full" />
          </span>
          <span className="w-3.5 h-3.5 rounded-full border-[1.75px] border-current" />
          <svg
            viewBox="0 0 14 14"
            width="13"
            height="13"
            fill="none"
            className="stroke-current"
            strokeWidth="1.7"
            strokeLinejoin="round"
          >
            <path d="M10.5 2.2L3 7l7.5 4.8V2.2z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
