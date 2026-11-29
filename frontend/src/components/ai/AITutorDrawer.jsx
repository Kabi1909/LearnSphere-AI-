import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import { Button } from '../common/Button';
import { MarkdownText } from '../common/MarkdownText';
import { Spinner } from '../common/Spinner';

const QUICK_PROMPTS = [
  'Explain the key concepts of this lesson simply',
  'Give me a practical real-world example',
  'What common mistakes should I avoid here?',
];

export function AITutorDrawer({ open, onClose, courseId, lessonId, lessonTitle }) {
  const toast = useToast();
  const [session, setSession] = useState(null);
  const [input, setInput] = useState('');
  const [initializing, setInitializing] = useState(false);
  const [sending, setSending] = useState(false);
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
  }, [session?.messages?.length]);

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

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full sm:w-[420px] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 bg-brand-600 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="h-5 w-5 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold truncate">LearnSphere AI Tutor</h3>
            {lessonTitle && (
              <p className="text-[11px] text-brand-100 truncate">Grounded in: {lessonTitle}</p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-brand-100 hover:bg-brand-700 hover:text-white"
          aria-label="Close AI Tutor"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {initializing ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : (
          <>
            {(!session?.messages || session.messages.length === 0) && (
              <div className="rounded-xl border border-brand-100 bg-white p-4 space-y-3">
                <div className="flex items-center gap-2 text-brand-700 font-semibold text-sm">
                  <Bot className="w-4 h-4" />
                  How can I help with this lesson?
                </div>
                <p className="text-xs text-slate-600">
                  Ask anything about this topic. I have your active course and lesson content in context.
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      className="text-left text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:border-brand-300 hover:bg-brand-50 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {session?.messages?.map((msg, idx) => (
              <div
                key={msg._id || idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    msg.role === 'user'
                      ? 'bg-brand-600 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <MarkdownText content={msg.content} />
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500 pl-1">
                <Spinner size="sm" />
                <span>LearnSphere AI is thinking...</span>
              </div>
            )}
            <div ref={endRef} />
          </>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-200 bg-white p-3 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this lesson..."
          disabled={initializing || sending}
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <Button type="submit" disabled={!input.trim() || initializing} loading={sending}>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
