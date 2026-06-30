'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useChat } from '@/lib/hooks/useChat';
import { Mic2, Sparkles, Loader2, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

interface Question {
  id: string;
  question: string;
  category: 'behavioral' | 'technical' | 'system-design';
  difficulty: 'easy' | 'medium' | 'hard';
  answer?: string;
  feedback?: string;
  isLoading?: boolean;
}

const defaultQuestions: Question[] = [
  { id: 'q-1', question: 'Tell me about a time you had to debug a complex production issue under pressure.', category: 'behavioral', difficulty: 'medium' },
  { id: 'q-2', question: 'Explain the difference between useCallback and useMemo in React. When would you use each?', category: 'technical', difficulty: 'medium' },
  { id: 'q-3', question: 'Design a URL shortener like bit.ly. Walk me through your architecture.', category: 'system-design', difficulty: 'hard' },
  { id: 'q-4', question: 'Describe a situation where you disagreed with your team lead. How did you handle it?', category: 'behavioral', difficulty: 'easy' },
  { id: 'q-5', question: 'What is the event loop in JavaScript? How does it handle async operations?', category: 'technical', difficulty: 'medium' },
];

const categoryColor = {
  behavioral: { text: 'var(--accent)', bg: 'rgba(129,140,248,0.1)' },
  technical: { text: 'var(--positive)', bg: 'var(--positive-bg)' },
  'system-design': { text: 'var(--warning)', bg: 'var(--warning-bg)' },
};

const difficultyColor = {
  easy: 'var(--positive)',
  medium: 'var(--warning)',
  hard: 'var(--negative)',
};

export default function InterviewPrepPage() {
  const [targetRole, setTargetRole] = useState('Senior Software Engineer');
  const [category, setCategory] = useState<'all' | 'behavioral' | 'technical' | 'system-design'>('all');
  const [questions, setQuestions] = useState<Question[]>(defaultQuestions);
  const [expandedQ, setExpandedQ] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);

  const { response, isLoading, error, sendMessage } = useChat('OPEN_AI', 'gpt-4o', false);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  useEffect(() => {
    if (response && !isLoading && activeQuestionId) {
      if (isGenerating) {
        // Generating new questions
        try {
          const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
          const parsed = JSON.parse(cleaned) as { questions: Omit<Question, 'id'>[] };
          const newQs = parsed.questions.map((q, i) => ({ ...q, id: `q-gen-${i + 1}` }));
          setQuestions(newQs);
          setIsGenerating(false);
          setActiveQuestionId(null);
        } catch {
          setIsGenerating(false);
          setActiveQuestionId(null);
          toast.error('Failed to generate questions. Please try again.');
        }
      } else {
        // Getting feedback on answer
        setQuestions(prev => prev.map(q =>
          q.id === activeQuestionId ? { ...q, feedback: response, isLoading: false } : q
        ));
        setActiveQuestionId(null);
      }
    }
  }, [response, isLoading]);

  const handleGenerateQuestions = () => {
    setIsGenerating(true);
    setActiveQuestionId('generating');
    setQuestions([]);

    const catFilter = category === 'all' ? 'behavioral, technical, and system design' : category;
    const prompt = `Generate 5 interview questions for a ${targetRole} position. Focus on ${catFilter} questions.

Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "<interview question>",
      "category": "<behavioral|technical|system-design>",
      "difficulty": "<easy|medium|hard>"
    }
  ]
}`;

    sendMessage([
      { role: 'system', content: 'You are an interview coach. Return only valid JSON.' },
      { role: 'user', content: prompt },
    ], { temperature: 0.7, max_tokens: 1000 });
  };

  const handleGetFeedback = (q: Question) => {
    const answer = userAnswer[q.id];
    if (!answer?.trim()) {
      toast.error('Please write your answer first');
      return;
    }

    setActiveQuestionId(q.id);
    setQuestions(prev => prev.map(item => item.id === q.id ? { ...item, isLoading: true } : item));

    const prompt = `You are an expert interviewer for ${targetRole} positions.

Question: "${q.question}"
Category: ${q.category}
Difficulty: ${q.difficulty}

Candidate's Answer: "${answer}"

Provide structured feedback with:
1. **Score**: X/10
2. **What was good**: 2-3 specific strengths
3. **What to improve**: 2-3 specific improvements
4. **Sample strong answer**: A concise model answer (3-5 sentences)

Be specific, constructive, and encouraging.`;

    sendMessage([
      { role: 'system', content: 'You are an expert technical interviewer providing detailed feedback.' },
      { role: 'user', content: prompt },
    ], { temperature: 0.5, max_tokens: 800 });
  };

  const filteredQuestions = category === 'all' ? questions : questions.filter(q => q.category === category);

  return (
    <AppLayout activePath="/interview-prep">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Interview Preparation</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
            Practice with AI-generated questions and get instant feedback on your answers
          </p>
        </div>

        {/* Controls */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Target Role</label>
              <input value={targetRole} onChange={e => setTargetRole(e.target.value)} className="input-base text-sm" suppressHydrationWarning />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value as any)} className="input-base text-sm">
                <option value="all">All Categories</option>
                <option value="behavioral">Behavioral</option>
                <option value="technical">Technical</option>
                <option value="system-design">System Design</option>
              </select>
            </div>
            <div className="flex items-end">
              <button onClick={handleGenerateQuestions} disabled={isGenerating || isLoading} className="btn-primary whitespace-nowrap">
                {isGenerating || isLoading ? <><Loader2 size={14} className="animate-spin" />Generating...</> : <><Sparkles size={14} />Generate Questions</>}
              </button>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-4">
          {filteredQuestions.length === 0 && !isGenerating && (
            <div className="text-center py-12" style={{ color: 'var(--muted-foreground)' }}>
              <Mic2 size={40} className="mx-auto mb-3 opacity-30" />
              <p>No questions yet. Generate some above!</p>
            </div>
          )}
          {(isGenerating || isLoading) && questions.length === 0 && (
            <div className="text-center py-12">
              <Loader2 size={32} className="mx-auto mb-3 animate-spin" style={{ color: 'var(--primary)' }} />
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Generating interview questions...</p>
            </div>
          )}
          {filteredQuestions.map((q, idx) => {
            const isExpanded = expandedQ === q.id;
            const catColors = categoryColor[q.category];
            return (
              <div key={q.id} className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <button
                  onClick={() => setExpandedQ(isExpanded ? null : q.id)}
                  className="w-full flex items-start gap-4 p-5 text-left"
                  suppressHydrationWarning
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                    style={{ background: catColors.bg, color: catColors.text }}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded capitalize font-medium" style={{ background: catColors.bg, color: catColors.text }}>
                        {q.category.replace('-', ' ')}
                      </span>
                      <span className="text-xs font-medium capitalize" style={{ color: difficultyColor[q.difficulty] }}>
                        {q.difficulty}
                      </span>
                      {q.feedback && <CheckCircle2 size={13} style={{ color: 'var(--positive)' }} />}
                    </div>
                    <p className="text-sm font-medium">{q.question}</p>
                  </div>
                  {isExpanded ? <ChevronUp size={16} className="shrink-0 mt-1" /> : <ChevronDown size={16} className="shrink-0 mt-1" />}
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 border-t" style={{ borderColor: 'var(--border)', background: 'rgba(0,0,0,0.1)' }}>
                    <div className="pt-4 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--muted-foreground)' }}>Your Answer</label>
                        <textarea
                          value={userAnswer[q.id] || ''}
                          onChange={e => setUserAnswer(prev => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Write your answer here... Be specific and use the STAR method for behavioral questions."
                          className="input-base resize-none text-sm w-full"
                          style={{ minHeight: '120px' }}
                          suppressHydrationWarning
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleGetFeedback(q)}
                          disabled={q.isLoading || (isLoading && activeQuestionId === q.id)}
                          className="btn-primary text-sm"
                        >
                          {q.isLoading ? <><Loader2 size={13} className="animate-spin" />Getting feedback...</> : <><Sparkles size={13} />Get AI Feedback</>}
                        </button>
                      </div>
                      {q.feedback && (
                        <div
                          className="rounded-xl p-4 text-sm"
                          style={{ background: 'rgba(110,231,183,0.05)', border: '1px solid rgba(110,231,183,0.15)' }}
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <Sparkles size={13} style={{ color: 'var(--primary)' }} />
                            <span className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>AI Feedback</span>
                          </div>
                          <div className="prose prose-sm prose-invert max-w-none">
                            <ReactMarkdown>{q.feedback}</ReactMarkdown>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
