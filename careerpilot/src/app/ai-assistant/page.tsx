'use client';
import React, { useState, useRef, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useChat } from '@/lib/hooks/useChat';
import { Send, Sparkles, User, Bot, Paperclip, X, Loader2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import SimpleMarkdown from '@/components/ui/SimpleMarkdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachmentName?: string;
}

const SYSTEM_PROMPT = `You are CareerPilot AI, an expert career coach and resume advisor. You help users:
- Analyze and improve their resumes
- Identify skill gaps for their target roles
- Create personalized learning roadmaps
- Prepare for technical and behavioral interviews
- Navigate career transitions and job searches
- Provide industry-specific career advice

Be concise, actionable, and encouraging. Use bullet points and structured responses when helpful. Always tailor advice to the user's specific situation.`;

const suggestedPrompts = [
  { id: 'sp-1', text: 'How can I improve my resume ATS score?' },
  { id: 'sp-2', text: 'What skills do I need for a Senior SWE role?' },
  { id: 'sp-3', text: 'Create a 3-month learning roadmap for AWS' },
  { id: 'sp-4', text: 'Help me prepare for a system design interview' },
  { id: 'sp-5', text: 'How do I negotiate a higher salary?' },
  { id: 'sp-6', text: 'What are the top skills for full-stack developers in 2026?' },
];

async function fileToBase64DataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const msgCounterRef = useRef(0);

  const { response, isLoading, error, sendMessage } = useChat('OPEN_AI', 'gpt-4o', true);

  useEffect(() => {
    if (error) {
      toast.error(error.message);
      // Remove the empty streaming placeholder on error
      setMessages(prev => prev.filter(m => m.id !== 'streaming'));
    }
  }, [error]);

  useEffect(() => {
    if (response && !isLoading) {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last?.id === 'streaming') {
          return [...prev.slice(0, -1), { ...last, id: `msg-${++msgCounterRef.current}`, content: response }];
        }
        return prev;
      });
    }
  }, [response, isLoading]);

  useEffect(() => {
    if (isLoading && response) {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last?.id === 'streaming') {
          return [...prev.slice(0, -1), { ...last, content: response }];
        }
        return prev;
      });
    }
  }, [response, isLoading]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const now = new Date();
    const userId = `msg-${++msgCounterRef.current}`;
    const assistantId = `msg-${++msgCounterRef.current}`;

    const userMessage: Message = {
      id: userId,
      role: 'user',
      content: messageText,
      timestamp: now,
      attachmentName: attachedFile?.name,
    };

    const assistantPlaceholder: Message = {
      id: 'streaming',
      role: 'assistant',
      content: '',
      timestamp: now,
    };

    setMessages(prev => [...prev, userMessage, assistantPlaceholder]);
    setInput('');
    setAttachedFile(null);

    const contentParts: any[] = [{ type: 'text', text: messageText }];
    if (attachedFile) {
      const base64 = await fileToBase64DataUri(attachedFile);
      if (attachedFile.type.startsWith('image/')) {
        contentParts.push({ type: 'image_url', image_url: { url: base64 } });
      } else {
        contentParts.push({ type: 'file', file: { file_data: base64 } });
      }
    }

    const apiMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.filter(m => m.id !== 'streaming').map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: attachedFile ? contentParts : messageText },
    ];

    sendMessage(apiMessages, { temperature: 0.7, max_tokens: 2048 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain'];
    if (!validTypes.includes(file.type)) {
      toast.error('Supported: JPEG, PNG, WebP, PDF, TXT');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File must be under 10MB');
      return;
    }
    setAttachedFile(file);
  };

  const clearChat = () => {
    setMessages([]);
    setInput('');
    setAttachedFile(null);
  };

  return (
    <AppLayout activePath="/ai-assistant">
      <div className="flex flex-col h-[calc(100vh-var(--topbar-height)-48px)] max-h-[800px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div>
            <h1 className="text-2xl font-bold">AI Career Assistant</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
              Powered by ChatGPT — ask anything about your career, resume, or job search
            </p>
          </div>
          {messages.length > 0 && (
            <button onClick={clearChat} className="btn-ghost text-sm gap-2">
              <RotateCcw size={14} />
              New Chat
            </button>
          )}
        </div>

        {/* Chat area */}
        <div
          className="flex-1 rounded-xl border overflow-hidden flex flex-col"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'rgba(110,231,183,0.1)', border: '1px solid rgba(110,231,183,0.2)' }}
                >
                  <Sparkles size={28} style={{ color: 'var(--primary)' }} />
                </div>
                <h3 className="text-lg font-bold mb-2">CareerPilot AI</h3>
                <p className="text-sm mb-6 max-w-md" style={{ color: 'var(--muted-foreground)' }}>
                  Your AI career coach. Ask me anything about resumes, skills, interviews, or career growth.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                  {suggestedPrompts.map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleSend(p.text)}
                      className="text-left px-4 py-3 rounded-xl border text-sm transition-all duration-150 hover:border-[var(--primary)]"
                      style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                      suppressHydrationWarning
                    >
                      {p.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: msg.role === 'user' ?'linear-gradient(135deg, var(--primary), var(--accent))' :'rgba(110,231,183,0.1)',
                      border: msg.role === 'assistant' ? '1px solid rgba(110,231,183,0.2)' : 'none',
                    }}
                  >
                    {msg.role === 'user'
                      ? <User size={14} style={{ color: 'var(--primary-foreground)' }} />
                      : <Bot size={14} style={{ color: 'var(--primary)' }} />
                    }
                  </div>
                  <div className={`max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    {msg.attachmentName && (
                      <div
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
                        style={{ background: 'rgba(129,140,248,0.1)', color: 'var(--accent)' }}
                      >
                        <Paperclip size={11} />
                        {msg.attachmentName}
                      </div>
                    )}
                    <div
                      className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                      style={{
                        background: msg.role === 'user' ? 'var(--primary)' : 'var(--muted)',
                        color: msg.role === 'user' ? 'var(--primary-foreground)' : 'var(--foreground)',
                        borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      }}
                    >
                      {msg.role === 'assistant' ? (
                        msg.content ? (
                          <SimpleMarkdown className="text-sm leading-relaxed">
                            {msg.content}
                          </SimpleMarkdown>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Loader2 size={14} className="animate-spin" style={{ color: 'var(--primary)' }} />
                            <span style={{ color: 'var(--muted-foreground)' }}>Thinking...</span>
                          </div>
                        )
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="border-t p-4 shrink-0" style={{ borderColor: 'var(--border)' }}>
            {attachedFile && (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-lg mb-3 text-xs"
                style={{ background: 'rgba(129,140,248,0.1)', color: 'var(--accent)' }}
              >
                <Paperclip size={12} />
                <span className="flex-1 truncate">{attachedFile.name}</span>
                <button onClick={() => setAttachedFile(null)}>
                  <X size={12} />
                </button>
              </div>
            )}
            <div className="flex items-end gap-3">
              <input
                ref={fileInputRef as any}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf,.txt"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="btn-ghost p-2 rounded-lg shrink-0"
                title="Attach file"
                suppressHydrationWarning
              >
                <Paperclip size={16} />
              </button>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about your career, resume, skills, or interviews..."
                className="input-base flex-1 resize-none text-sm"
                style={{ minHeight: '44px', maxHeight: '120px', paddingTop: '10px', paddingBottom: '10px' }}
                rows={1}
                disabled={isLoading}
                suppressHydrationWarning
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="btn-primary shrink-0 p-2.5 rounded-xl"
                style={{ height: '44px', width: '44px' }}
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
            <p className="text-xs mt-2 text-center" style={{ color: 'var(--muted-foreground)' }}>
              Press Enter to send · Shift+Enter for new line · Attach PDF/images for analysis
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
