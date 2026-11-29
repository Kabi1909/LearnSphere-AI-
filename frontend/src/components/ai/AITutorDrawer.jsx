import { BookOpen, Bot, Check, Copy, Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getInitials } from '../../utils/formatters';
import { Button } from '../common/Button';
import { MarkdownText } from '../common/MarkdownText';
import { Skeleton } from '../common/Skeleton';

const QUICK_PROMPTS = [
  'Explain the key concepts of this lesson simply',
  'Give me a practical real-world example',
  'What common mistakes should I avoid here?',
  'Quiz me with 2 quick self-check questions',
];

function GeminiTypingBubble() {
  return (
    <div className="flex items-center gap-2.5 pl-0.5 animate-fade-in">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-xs">
        <Sparkles className="w-3.5 h-3.5" />
      </span>
      <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-brand-100 bg-white px-4 py-2.5 shadow-card">
        <div className="flex items-center gap-1" aria-label="LearnSphere AI is typing">
          <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.3s]" />
          <span className="h-2 w-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
          <span className="h-2 w-2 rounded-full bg-violet-500 animate-bounce" />
        </div>
        <span className="text-[11px] font-medium text-slate-500">Gemini is thinking</span>
      </div>
    </div>
  );
}

export function AITutorDrawer({ open, onClose, courseId, lessonId, lessonTitle }) {
  const { user } = useAuth();
  const toast = useToast();
  const [session, setSession] = useState(null);
  const [input, setInput] = useState('');
  const [initializing, setInitializing] = useState(false);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const initSession = async () => {
      setInitializing(true);
      try {
        const res = await aiApi.createSession({
          courseId,
          lessonId,
          title: lessonTitle ? `Tutor: ${lessonTitle}` : 'Lesson Tutor',
        });
        if (!cancelled) setSession(res.data.session);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to start AI Tutor'));
      } finally {
        if (!cancelled) setInitializing(false);
      }
    };

    initSession();
    return () => {
      cancelled = true;
    };
  }, [open, courseId, lessonId, lessonTitle, toast]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages?.length, sending]);

  if (!open) return null;

  const handleSend = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || !session || sending) return;

    setInput('');
    setSending(true);
    try {
      const res = await aiApi.sendMessage(session._id, {
        message: text,
        courseId,
        lessonId,
      });
      setSession(res.data.session);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to get AI response'));
    } finally {
      setSending(false);
    }
  };

  const handleCopyReply = async (id, content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full sm:w-[440px] bg-white border-l border-slate-200/90 shadow-modal flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-brand-700/30 bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold truncate">LearnSphere AI Tutor</h3>
            {lessonTitle && (
              <p className="text-[11px] text-brand-100 truncate">
                Grounded in: {lessonTitle}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-brand-100 hover:bg-white/15 hover:text-white transition-colors"
          aria-label="Close AI Tutor"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]">
        {initializing ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-16 w-4/5 rounded-2xl" />
            <Skeleton className="h-10 w-2/3 rounded-2xl ml-auto" />
            <Skeleton className="h-24 w-5/6 rounded-2xl" />
          </div>
        ) : (
          <>
            {(!session?.messages || session.messages.length === 0) && (
              <div className="rounded-2xl border border-brand-200/70 bg-white p-4 space-y-3 shadow-card">
                <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
                  <div className="rounded-lg bg-brand-50 p-1.5 text-brand-600">
                    <Bot className="w-4 h-4" />
                  </div>
                  How can I help with this lesson?
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ask anything about this topic. I have your active course and lesson content loaded as context.
                </p>
                <div className="flex flex-col gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="text-left text-xs font-medium rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-slate-700 hover:border-brand-300 hover:bg-brand-50/70 hover:text-brand-800 transition-colors"
                    >
                      ✦ {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {session?.messages?.map((msg, idx) => {
              const key = msg._id || `m-${idx}`;
              const isUser = msg.role === 'user';
              return (
                <div
                  key={key}
                  className={`flex items-start gap-2.5 ${
                    isUser ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {isUser ? (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white shadow-xs mt-0.5">
                      {getInitials(user?.name)}
                    </span>
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-xs mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                  )}

                  <div
                    className={`group max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      isUser
                        ? 'bg-brand-600 text-white rounded-tr-sm shadow-xs'
                        : 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-sm shadow-card'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <>
                        <MarkdownText content={msg.content} />
                        <div className="mt-2 pt-1.5 border-t border-slate-100 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleCopyReply(key, msg.content)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          >
                            {copiedId === key ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && <GeminiTypingBubble />}
            <div ref={endRef} />
          </>
        )}
      </div>

      {/* Active-Context Pill + Composer */}
      <div className="border-t border-slate-200/80 bg-white px-3 pt-2.5 pb-3 space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 max-w-full rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-700 ring-1 ring-inset ring-brand-200/70">
            <BookOpen className="w-3 h-3 shrink-0 text-brand-600" />
            <span className="truncate">
              Context: {lessonTitle || 'Active Course Lesson'}
            </span>
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about this lesson..."
            disabled={initializing || sending}
            className="flex-1 rounded-xl border border-slate-200/90 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          />
          <Button type="submit" disabled={!input.trim() || initializing} loading={sending}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
