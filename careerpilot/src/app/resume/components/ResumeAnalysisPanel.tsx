'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Briefcase, GraduationCap, Code2, FileText, FolderOpen, Award, ChevronDown, ChevronUp, Lightbulb, Download, CheckCircle2, XCircle, AlertTriangle, Loader2, Upload } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const ATSScoreRing = dynamic(() => import('./ATSScoreRing'), { ssr: false });

interface SectionScore {
  id: string;
  label: string;
  icon: React.ElementType;
  score: number;
  maxScore: number;
  status: 'good' | 'fair' | 'poor';
  issues: string[];
  suggestions: string[];
}

interface AnalysisResult {
  atsScore: number;
  resumeScore: number;
  overallFeedback: string;
  strengths: number;
  improvements: number;
  criticalIssues: number;
  sections: {
    id: string;
    label: string;
    score: number;
    status: 'good' | 'fair' | 'poor';
    issues: string[];
    suggestions: string[];
  }[];
  matchedKeywords: string[];
  missingKeywords: { word: string; priority: string }[];
}

const sectionIconMap: Record<string, React.ElementType> = {
  'sec-experience': Briefcase,
  'sec-education': GraduationCap,
  'sec-skills': Code2,
  'sec-summary': FileText,
  'sec-projects': FolderOpen,
  'sec-achievements': Award,
};

const statusColor = {
  good: { text: 'var(--positive)', bg: 'var(--positive-bg)' },
  fair: { text: 'var(--warning)', bg: 'var(--warning-bg)' },
  poor: { text: 'var(--negative)', bg: 'var(--negative-bg)' },
};

interface ResumeAnalysisPanelProps {
  analysisResult?: AnalysisResult | null;
  isAnalyzing?: boolean;
}

export default function ResumeAnalysisPanel({ analysisResult, isAnalyzing }: ResumeAnalysisPanelProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  if (isAnalyzing) {
    return (
      <div className="rounded-xl border p-12 flex flex-col items-center justify-center text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(110,231,183,0.1)', border: '1px solid rgba(110,231,183,0.2)' }}>
          <Loader2 size={28} className="animate-spin" style={{ color: 'var(--primary)' }} />
        </div>
        <h3 className="font-semibold mb-2">Analyzing your resume...</h3>
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Gemini AI is reviewing your resume for ATS compatibility, keyword gaps, and section quality.
        </p>
        <div className="flex flex-wrap gap-2 mt-4 justify-center">
          {['Parsing content', 'ATS scoring', 'Keyword analysis', 'Generating feedback'].map((step, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded-full" style={{ background: 'rgba(110,231,183,0.1)', color: 'var(--primary)' }}>
              {step}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (!analysisResult) {
    return (
      <div className="rounded-xl border p-12 flex flex-col items-center justify-center text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
          <Upload size={28} style={{ color: 'var(--muted-foreground)' }} />
        </div>
        <h3 className="font-semibold mb-2">No Resume Analyzed Yet</h3>
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Upload your resume on the left to get a full ATS score, keyword analysis, and section-by-section feedback.
        </p>
      </div>
    );
  }

  const sections: SectionScore[] = analysisResult.sections.map(s => ({
    ...s,
    icon: sectionIconMap[s.id] || FileText,
    maxScore: 100,
  }));

  return (
    <div className="space-y-5">
      {/* Top row: ATS ring + overall feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border p-5 flex flex-col items-center justify-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <ATSScoreRing score={analysisResult.atsScore} resumeScore={analysisResult.resumeScore} />
        </div>
        <div className="lg:col-span-2 rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Overall Feedback</h3>
            <button suppressHydrationWarning className="btn-ghost text-xs py-1.5 px-3">
              <Download size={13} />Download Report
            </button>
          </div>
          <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--muted-foreground)' }}>{analysisResult.overallFeedback}</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'fb-strengths', label: 'Strengths', value: analysisResult.strengths, color: 'var(--positive)' },
              { id: 'fb-improvements', label: 'Improvements', value: analysisResult.improvements, color: 'var(--warning)' },
              { id: 'fb-critical', label: 'Critical Issues', value: analysisResult.criticalIssues, color: 'var(--negative)' },
            ].map((stat) => (
              <div key={stat.id} className="rounded-lg p-3 text-center border" style={{ background: `${stat.color}10`, borderColor: `${stat.color}25` }}>
                <p className="text-xl font-bold tabular-nums" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section scores */}
      <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold">Section Analysis</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Click any section to see detailed suggestions</p>
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {sections.map((section) => {
            const isExpanded = expandedSection === section.id;
            const colors = statusColor[section.status];
            const Icon = section.icon;
            return (
              <div key={section.id}>
                <button
                  suppressHydrationWarning
                  onClick={() => setExpandedSection(isExpanded ? null : section.id)}
                  className="resume-section-btn w-full px-5 py-4 flex items-center gap-4 transition-colors duration-150 text-left"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: colors.bg, border: `1px solid ${colors.text}25` }}>
                    <Icon size={15} style={{ color: colors.text }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium">{section.label}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold font-mono tabular-nums" style={{ color: colors.text }}>{section.score}/100</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize" style={{ background: colors.bg, color: colors.text }}>{section.status}</span>
                        {isExpanded ? <ChevronUp size={14} style={{ color: 'var(--muted-foreground)' }} /> : <ChevronDown size={14} style={{ color: 'var(--muted-foreground)' }} />}
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{ width: `${section.score}%`, background: colors.text }} />
                    </div>
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-5 pb-4 slide-up" style={{ borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.15)' }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                      {section.issues.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold mb-2" style={{ color: 'var(--negative)' }}>Issues Found</p>
                          <ul className="space-y-1.5">
                            {section.issues.map((issue, idx) => (
                              <li key={`issue-${section.id}-${idx}`} className="flex items-start gap-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                                <XCircle size={12} className="shrink-0 mt-0.5" style={{ color: 'var(--negative)' }} />
                                {issue}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--positive)' }}>Suggestions</p>
                        <ul className="space-y-1.5">
                          {section.suggestions.map((sug, idx) => (
                            <li key={`sug-${section.id}-${idx}`} className="flex items-start gap-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                              <Lightbulb size={12} className="shrink-0 mt-0.5" style={{ color: 'var(--warning)' }} />
                              {sug}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Keyword analysis */}
      <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <h3 className="text-sm font-semibold mb-4">Keyword Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 size={14} style={{ color: 'var(--positive)' }} />
              <p className="text-xs font-semibold" style={{ color: 'var(--positive)' }}>Matched Keywords ({analysisResult.matchedKeywords.length})</p>
            </div>
            {analysisResult.matchedKeywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analysisResult.matchedKeywords.map((kw, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-medium" style={{ background: 'var(--positive-bg)', color: 'var(--positive)', border: '1px solid rgba(110,231,183,0.2)' }}>
                    {kw}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No matched keywords found.</p>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <XCircle size={14} style={{ color: 'var(--negative)' }} />
              <p className="text-xs font-semibold" style={{ color: 'var(--negative)' }}>Missing Keywords ({analysisResult.missingKeywords.length})</p>
            </div>
            {analysisResult.missingKeywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analysisResult.missingKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1"
                    style={{
                      background: kw.priority === 'critical' ? 'var(--negative-bg)' : kw.priority === 'high' ? 'var(--warning-bg)' : 'var(--muted)',
                      color: kw.priority === 'critical' ? 'var(--negative)' : kw.priority === 'high' ? 'var(--warning)' : 'var(--muted-foreground)',
                      border: `1px solid ${kw.priority === 'critical' ? 'rgba(248,113,113,0.2)' : kw.priority === 'high' ? 'rgba(251,191,36,0.2)' : 'var(--border)'}`,
                    }}
                  >
                    {kw.word}
                    {kw.priority === 'critical' && <AlertTriangle size={10} />}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No missing keywords detected.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}