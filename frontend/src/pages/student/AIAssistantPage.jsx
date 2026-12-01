import {
  BookOpen,
  Bot,
  Check,
  Copy,
  MessageSquarePlus,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { MarkdownText } from '../../components/common/MarkdownText';
import { PageHeader } from '../../components/common/PageHeader';
import { Skeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime, getInitials } from '../../utils/formatters';

const STARTER_PROMPTS = [
  'Create a 5-minute study plan for the key concepts in this course',
  'Explain JWT refresh token rotation with a concise diagram or steps',
  'Give me 3 interview-style questions to test my understanding',
  'Summarize best practices for structuring a MERN REST API',
];

function GeminiTypingBubble() {
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-xs mt-0.5">
        <Sparkles className="w-4 h-4" />
      </span>
      <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-brand-100 bg-white px-4 py-3 shadow-card">
        <div className="flex items-center gap-1" aria-label="Gemini AI is typing">
          <span className="h-2 w-2 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.3s]" />
          <span className="h-2 w-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
          <span className="h-2 w-2 rounded-full bg-violet-500 animate-bounce" />
        </div>
        <span className="text-xs font-medium text-slate-500">Gemini is generating...</span>
      </div>
    </div>
  );
}

export default function AIAssistantPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [sessionSearch, setSessionSearch] = useState('');
  const [input, setInput] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoadingList(true);
      try {
        const [sRes, cRes] = await Promise.all([
          aiApi.listSessions(),
          courseApi.listCourses({ limit: 30 }),
        ]);
        if (!active) return;
        const list = sRes.data.sessions || [];
        setSessions(list);
        setCourses(cRes.data.courses || []);
        if (list.length > 0) {
          const detail = await aiApi.getSession(list[0]._id);
          if (active) setActiveSession(detail.data.session);
        }
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load AI sessions'));
      } finally {
        if (active) setLoadingList(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [toast]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length, sending]);

  const filteredSessions = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        s.courseId?.title?.toLowerCase().includes(q)
    );
  }, [sessions, sessionSearch]);

  const handleCreateSession = async () => {
    try {
      const res = await aiApi.createSession({
        courseId: selectedCourseId || null,
      });
      const created = res.data.session;
      setActiveSession(created);
      setSessions((prev) => [
        {
          _id: created._id,
          title: created.title,
          courseId: courses.find((c) => c._id === selectedCourseId) || null,
          updatedAt: created.updatedAt,
          messageCount: 0,
        },
        ...prev,
      ]);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not start session'));
    }
  };

  const handleSelectSession = async (id) => {
    setLoadingChat(true);
    try {
      const res = await aiApi.getSession(id);
      setActiveSession(res.data.session);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to open session'));
    } finally {
      setLoadingChat(false);
    }
  };

  const handleDeleteSession = async (e, id) => {
    e.stopPropagation();
    try {
      await aiApi.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s._id !== id));
      if (activeSession?._id === id) {
        setActiveSession(null);
      }
      toast.success('Chat session deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete session'));
    }
  };

  const sendPrompt = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;

    let sessionId = activeSession?._id;
    setSending(true);
    setInput('');

    try {
      if (!sessionId) {
        const createdRes = await aiApi.createSession({
          courseId: selectedCourseId || null,
        });
        sessionId = createdRes.data.session._id;
      }

      const res = await aiApi.sendMessage(sessionId, { message: text });
      setActiveSession(res.data.session);
      const listRes = await aiApi.listSessions();
      setSessions(listRes.data.sessions || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to get AI reply'));
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async (id, content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const selectedCourseObj = courses.find((c) => c._id === selectedCourseId);
  const activeContextLabel = activeSession?.courseId
    ? activeSession.lessonId
      ? `${activeSession.courseId.title} › ${activeSession.lessonId.title}`
      : activeSession.courseId.title
    : selectedCourseObj
      ? selectedCourseObj.title
      : 'General Study Mode';

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Learning Assistant"
        subtitle="Ask study questions, debug code, or explore course concepts powered by Google Gemini."
        badge={
          <Badge color="brand" dot>
            Gemini Tutor
          </Badge>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-13.5rem)] min-h-[540px]">
        {/* Sessions Sidebar with Search Filter */}
        <Card
          padding={false}
          reveal={false}
          style={{ animationDelay: '0ms' }}
          className="lg:col-span-4 flex flex-col overflow-hidden animate-reveal-up"
        >
          <div className="p-3.5 border-b border-slate-100 space-y-2.5 bg-slate-50/80">
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            >
              <option value="">General Study Context</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  Course: {c.title}
                </option>
              ))}
            </select>
            <Button size="sm" className="w-full" onClick={handleCreateSession}>
              <MessageSquarePlus className="w-4 h-4" />
              New Learning Chat
            </Button>

            {/* Past Chats Search Input */}
            <div className="relative pt-0.5">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={sessionSearch}
                onChange={(e) => setSessionSearch(e.target.value)}
                placeholder="Search past chats..."
                className="w-full rounded-lg border border-slate-200/90 bg-white pl-8 pr-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingList ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ) : filteredSessions.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-400">
                {sessionSearch
                  ? 'No chat sessions match your search.'
                  : 'No conversations yet. Click a starter prompt or ask a question!'}
              </p>
            ) : (
              filteredSessions.map((s) => (
                <div
                  key={s._id}
                  onClick={() => handleSelectSession(s._id)}
                  className={`p-3.5 cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                    activeSession?._id === s._id
                      ? 'bg-brand-50/80 border-l-4 border-brand-600'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {s.title}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {s.courseId?.title || 'General Chat'} ·{' '}
                      {formatRelativeTime(s.updatedAt)}
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSession(e, s._id)}
                    className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    title="Delete chat"
                    aria-label="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Chat Workspace */}
        <Card
          padding={false}
          reveal={false}
          style={{ animationDelay: '80ms' }}
          className="lg:col-span-8 flex flex-col overflow-hidden animate-reveal-up"
        >
          <div className="px-5 py-3.5 border-b border-slate-100 bg-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-xs">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {activeSession?.title || 'New Learning Chat'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {activeContextLabel}
                </p>
              </div>
            </div>
            <Badge color="emerald" dot className="hidden sm:inline-flex">
              Ready
            </Badge>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#F8FAFC]">
            {loadingChat ? (
              <div className="space-y-4">
                <Skeleton className="h-14 w-3/5 rounded-2xl ml-auto" />
                <Skeleton className="h-28 w-4/5 rounded-2xl" />
              </div>
            ) : !activeSession?.messages || activeSession.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-md mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Ready to help you learn faster
                </h3>
                <p className="mt-1 max-w-md text-xs text-slate-500 leading-relaxed">
                  Choose a starter prompt below or ask your own question for step-by-step explanations and code examples.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl w-full">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendPrompt(prompt)}
                      className="text-left rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-xs hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-800 transition-all"
                    >
                      ✦ {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeSession.messages.map((msg, idx) => {
                const key = msg._id || `msg-${idx}`;
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={key}
                    className={`flex items-start gap-3 ${
                      isUser ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {isUser ? (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white shadow-xs mt-0.5">
                        {getInitials(user?.name)}
                      </span>
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-xs mt-0.5">
                        <Sparkles className="w-4 h-4" />
                      </span>
                    )}

                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm ${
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
                          <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleCopy(key, msg.content)}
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
                                  Copy reply
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {sending && <GeminiTypingBubble />}
            <div ref={endRef} />
          </div>

          {/* Active Context Pill + Composer */}
          <div className="border-t border-slate-200/80 bg-white px-3.5 pt-2.5 pb-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 max-w-full rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-700 ring-1 ring-inset ring-brand-200/70">
                <BookOpen className="w-3 h-3 shrink-0 text-brand-600" />
                <span className="truncate">Active Context: {activeContextLabel}</span>
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt();
              }}
              className="flex gap-2.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask LearnSphere AI anything..."
                disabled={sending}
                className="flex-1 rounded-xl border border-slate-200/90 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
              />
              <Button type="submit" disabled={!input.trim()} loading={sending}>
                <Send className="w-4 h-4" />
                Send
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
