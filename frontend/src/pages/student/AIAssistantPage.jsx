import { Bot, MessageSquarePlus, Send, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { MarkdownText } from '../../components/common/MarkdownText';
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime } from '../../utils/formatters';

export default function AIAssistantPage() {
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [input, setInput] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);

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
  }, [activeSession?.messages?.length]);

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

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-600" />
            AI Learning Assistant
          </h1>
          <p className="text-sm text-slate-500">
            Ask study questions, debug code, or explore course concepts powered by Google Gemini.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-13rem)] min-h-[520px]">
        {/* Sessions Sidebar */}
        <Card padding={false} className="lg:col-span-4 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-slate-100 space-y-2 bg-slate-50">
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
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
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingList ? (
              <div className="flex justify-center py-10">
                <Spinner />
              </div>
            ) : sessions.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-400">
                No conversations yet. Start typing below!
              </p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s._id}
                  onClick={() => handleSelectSession(s._id)}
                  className={`p-3.5 cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                    activeSession?._id === s._id
                      ? 'bg-brand-50 border-l-4 border-brand-600'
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
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Chat Area */}
        <Card padding={false} className="lg:col-span-8 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-white flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Bot className="w-5 h-5 text-brand-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {activeSession?.title || 'New Learning Chat'}
                </p>
                {activeSession?.courseId && (
                  <p className="text-[11px] text-brand-600 truncate">
                    Context: {activeSession.courseId.title}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {loadingChat ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : !activeSession?.messages || activeSession.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
                <div className="rounded-full bg-brand-50 p-3 text-brand-600 mb-3">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Ready to help you learn faster
                </h3>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Ask for concept breakdowns, study guides, MERN architecture tips, or code explanations.
                </p>
              </div>
            ) : (
              activeSession.messages.map((msg, idx) => (
                <div
                  key={msg._id || idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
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
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Spinner size="sm" />
                <span>Generating response...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="border-t border-slate-200 bg-white p-3 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask LearnSphere AI anything..."
              disabled={sending}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <Button type="submit" disabled={!input.trim()} loading={sending}>
              <Send className="w-4 h-4" />
              Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
