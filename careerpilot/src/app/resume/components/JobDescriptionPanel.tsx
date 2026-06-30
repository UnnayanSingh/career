'use client';
import React, { useState, useEffect } from 'react';
import { ClipboardPaste, Upload, Loader2, Sparkles, CheckCircle2, XCircle, BookOpen, ArrowRight, FileSearch } from 'lucide-react';
import { useChat } from '@/lib/hooks/useChat';
import toast from 'react-hot-toast';

interface JobDescriptionPanelProps {
  mode: 'jd-match' | 'skill-gap';
  resumeBase64?: string | null;
}

interface MatchResult {
  matchPercentage: number;
  jobTitle: string;
  matchedSkills: { skill: string; relevance: string }[];
  missingSkills: { skill: string; relevance: string }[];
  suggestions: string[];
}

interface SkillGapItem {
  skill: string;
  priority: 'critical' | 'high' | 'medium';
  estimatedHours: number;
  resource: string;
}

interface SkillGapResult {
  totalHours: number;
  gaps: SkillGapItem[];
}

const priorityColor = {
  critical: { text: 'var(--negative)', bg: 'var(--negative-bg)', border: 'rgba(248,113,113,0.2)' },
  high: { text: 'var(--warning)', bg: 'var(--warning-bg)', border: 'rgba(251,191,36,0.2)' },
  medium: { text: 'var(--info)', bg: 'var(--info-bg)', border: 'rgba(129,140,248,0.2)' },
};

export default function JobDescriptionPanel({ mode, resumeBase64 }: JobDescriptionPanelProps) {
  const [inputMode, setInputMode] = useState<'paste' | 'upload'>('paste');
  const [jdText, setJdText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [skillGapResult, setSkillGapResult] = useState<SkillGapResult | null>(null);
  const [hasResult, setHasResult] = useState(false);

  const { response, isLoading, error, sendMessage } = useChat('GEMINI', 'gemini/gemini-2.5-flash', false);

  // Reset results when mode changes
  useEffect(() => {
    setHasResult(false);
    setMatchResult(null);
    setSkillGapResult(null);
    setJdText('');
  }, [mode]);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  useEffect(() => {
    if (response && !isLoading && isAnalyzing) {
      try {
        const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (mode === 'jd-match') {
          setMatchResult(parsed as MatchResult);
        } else {
          setSkillGapResult(parsed as SkillGapResult);
        }
        setHasResult(true);
        setIsAnalyzing(false);
        toast.success('Analysis complete!');
      } catch {
        setIsAnalyzing(false);
        toast.error('Analysis failed. Please try again.');
      }
    }
  }, [response, isLoading]);

  const handleAnalyze = async () => {
    if (!jdText.trim()) return;
    setIsAnalyzing(true);
    setHasResult(false);
    setMatchResult(null);
    setSkillGapResult(null);

    let prompt = '';
    if (mode === 'jd-match') {
      prompt = `Analyze how well a resume matches this job description.

Job Description:
${jdText}

Return ONLY valid JSON:
{
  "matchPercentage": <0-100>,
  "jobTitle": "<extracted job title and company if visible>",
  "matchedSkills": [{"skill": "<skill>", "relevance": "<core|tool|soft>"}],
  "missingSkills": [{"skill": "<skill>", "relevance": "<critical|high|medium>"}],
  "suggestions": ["<actionable suggestion 1>", "<actionable suggestion 2>", "<actionable suggestion 3>", "<actionable suggestion 4>"]
}`;
    } else {
      prompt = `Identify skill gaps between a resume and this job description, and provide a learning plan.

Job Description:
${jdText}

Return ONLY valid JSON:
{
  "totalHours": <total estimated learning hours>,
  "gaps": [
    {
      "skill": "<skill name>",
      "priority": "<critical|high|medium>",
      "estimatedHours": <hours to learn>,
      "resource": "<specific course or book recommendation>"
    }
  ]
}`;
    }

    const messages: any[] = [
      { role: 'system', content: 'You are a career analyst. Return only valid JSON.' },
    ];

    if (resumeBase64) {
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'file', file: { file_data: resumeBase64 } },
        ],
      });
    } else {
      messages.push({ role: 'user', content: prompt });
    }

    sendMessage(messages, { temperature: 0.3, max_tokens: 1500 });
  };

  return (
    <div className="space-y-5">
      {/* Input section */}
      <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold">
              {mode === 'jd-match' ? 'Job Description Matching' : 'Skill Gap Analyzer'}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
              {mode === 'jd-match' ?'Paste a job description to see how well your resume matches' :'Compare your skills against job requirements to find gaps'}
            </p>
          </div>
          <div className="flex rounded-lg p-0.5" style={{ background: 'var(--muted)' }}>
            {(['paste', 'upload'] as const).map((m) => (
              <button
                key={`input-mode-${m}`}
                onClick={() => setInputMode(m)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150"
                style={{ background: inputMode === m ? 'var(--card)' : 'transparent', color: inputMode === m ? 'var(--foreground)' : 'var(--muted-foreground)' }}
              >
                {m === 'paste' ? <ClipboardPaste size={12} /> : <Upload size={12} />}
                {m === 'paste' ? 'Paste JD' : 'Upload JD'}
              </button>
            ))}
          </div>
        </div>

        {inputMode === 'paste' ? (
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the full job description here — include requirements, responsibilities, and preferred qualifications for best results..."
            className="input-base resize-none text-sm"
            style={{ minHeight: '140px', lineHeight: '1.6' }}
            suppressHydrationWarning
          />
        ) : (
          <div className="drop-zone p-8 text-center cursor-pointer">
            <Upload size={20} className="mx-auto mb-2" style={{ color: 'var(--muted-foreground)' }} />
            <p className="text-sm font-medium">Drop JD file here</p>
            <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>PDF or DOCX · Max 5 MB</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {jdText.length > 0 ? `${jdText.length} characters` : 'Paste a job description to get started'}
          </p>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || isLoading || (!jdText.trim() && inputMode === 'paste')}
            className="btn-primary text-sm"
            style={{ height: '36px' }}
          >
            {isAnalyzing || isLoading ? (
              <><Loader2 size={14} className="animate-spin" />Analyzing...</>
            ) : (
              <><Sparkles size={14} />{mode === 'jd-match' ? 'Match Resume' : 'Analyze Gaps'}</>
            )}
          </button>
        </div>
      </div>

      {/* Empty state — no result yet */}
      {!hasResult && !isAnalyzing && !isLoading && (
        <div className="rounded-xl border p-10 flex flex-col items-center justify-center text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
            <FileSearch size={24} style={{ color: 'var(--muted-foreground)' }} />
          </div>
          <h3 className="font-semibold mb-1">
            {mode === 'jd-match' ? 'No Match Result Yet' : 'No Skill Gap Analysis Yet'}
          </h3>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {mode === 'jd-match' ?'Paste a job description above and click "Match Resume" to see your match score, matched skills, and missing skills.' : 'Paste a job description above and click"Analyze Gaps" to get a personalized learning plan.'}
          </p>
        </div>
      )}

      {/* Loading state */}
      {(isAnalyzing || isLoading) && (
        <div className="rounded-xl border p-10 flex flex-col items-center justify-center text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <Loader2 size={28} className="animate-spin mb-3" style={{ color: 'var(--primary)' }} />
          <p className="text-sm font-medium">Analyzing with Gemini AI...</p>
          <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>This may take a few seconds</p>
        </div>
      )}

      {/* JD Match Results */}
      {hasResult && mode === 'jd-match' && matchResult && (
        <div className="space-y-4 fade-in">
          <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Match Result</h3>
              <span className="badge-info">{matchResult.jobTitle}</span>
            </div>
            <div className="flex items-center gap-6 mb-4">
              <div className="relative w-20 h-20 shrink-0">
                <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                  <circle cx="40" cy="40" r="32" fill="none" stroke="var(--muted)" strokeWidth="8" />
                  <circle
                    cx="40" cy="40" r="32" fill="none"
                    stroke={matchResult.matchPercentage >= 80 ? 'var(--positive)' : matchResult.matchPercentage >= 60 ? 'var(--warning)' : 'var(--negative)'}
                    strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 32}
                    strokeDashoffset={2 * Math.PI * 32 - (matchResult.matchPercentage / 100) * 2 * Math.PI * 32}
                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold tabular-nums">{matchResult.matchPercentage}%</span>
                  <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>match</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium mb-1">
                  {matchResult.matchPercentage >= 80 ? 'Strong match — apply now!' : matchResult.matchPercentage >= 60 ? 'Good match — a few gaps to close' : 'Moderate match — significant gaps'}
                </p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                  {matchResult.matchedSkills.length} skills matched · {matchResult.missingSkills.length} skills missing
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 size={13} style={{ color: 'var(--positive)' }} />
                  <p className="text-xs font-semibold" style={{ color: 'var(--positive)' }}>Matched Skills ({matchResult.matchedSkills.length})</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchResult.matchedSkills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md text-xs font-medium" style={{ background: 'var(--positive-bg)', color: 'var(--positive)', border: '1px solid rgba(110,231,183,0.2)' }}>
                      {s.skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <XCircle size={13} style={{ color: 'var(--negative)' }} />
                  <p className="text-xs font-semibold" style={{ color: 'var(--negative)' }}>Missing Skills ({matchResult.missingSkills.length})</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchResult.missingSkills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md text-xs font-medium" style={{
                      background: s.relevance === 'critical' ? 'var(--negative-bg)' : s.relevance === 'high' ? 'var(--warning-bg)' : 'var(--muted)',
                      color: s.relevance === 'critical' ? 'var(--negative)' : s.relevance === 'high' ? 'var(--warning)' : 'var(--muted-foreground)',
                      border: `1px solid ${s.relevance === 'critical' ? 'rgba(248,113,113,0.2)' : s.relevance === 'high' ? 'rgba(251,191,36,0.2)' : 'var(--border)'}`,
                    }}>
                      {s.skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {matchResult.suggestions.length > 0 && (
            <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <h3 className="text-sm font-semibold mb-3">Actionable Suggestions</h3>
              <ul className="space-y-2">
                {matchResult.suggestions.map((sug, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: 'var(--muted-foreground)' }}>
                    <ArrowRight size={14} className="shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
                    {sug}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Skill Gap Results */}
      {hasResult && mode === 'skill-gap' && skillGapResult && (
        <div className="space-y-4 fade-in">
          <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Skill Gap Learning Plan</h3>
              <span className="badge-warning">{skillGapResult.totalHours || skillGapResult.gaps.reduce((a, g) => a + g.estimatedHours, 0)}h total</span>
            </div>
            <div className="space-y-3">
              {skillGapResult.gaps.map((gap, i) => {
                const colors = priorityColor[gap.priority] || priorityColor.medium;
                return (
                  <div key={i} className="rounded-lg border p-4" style={{ background: 'rgba(0,0,0,0.1)', borderColor: 'var(--border)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{gap.skill}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium capitalize" style={{ background: colors.bg, color: colors.text, border: `1px solid ${colors.border}` }}>
                          {gap.priority}
                        </span>
                      </div>
                      <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{gap.estimatedHours}h</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <BookOpen size={12} className="shrink-0 mt-0.5" style={{ color: 'var(--info)' }} />
                      <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{gap.resource}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}