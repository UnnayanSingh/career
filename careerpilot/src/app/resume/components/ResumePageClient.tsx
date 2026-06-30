'use client';
import React, { useState, useEffect, useRef } from 'react';
import ResumeUploadPanel from './ResumeUploadPanel';
import ResumeAnalysisPanel from './ResumeAnalysisPanel';
import JobDescriptionPanel from './JobDescriptionPanel';
import { useChat } from '@/lib/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export type ResumeTabType = 'analysis' | 'jd-match' | 'skill-gap';

/**
 * Attempts to repair a truncated JSON string by closing any open
 * strings, arrays, and objects so JSON.parse can succeed.
 */
function repairTruncatedJson(raw: string): string {
  let result = raw;
  // Close any unterminated string value by appending a quote if needed
  // Count unescaped quotes to detect open string
  let inString = false;
  let i = 0;
  while (i < result.length) {
    const ch = result[i];
    if (ch === '\\' && inString) { i += 2; continue; }
    if (ch === '"') inString = !inString;
    i++;
  }
  if (inString) result += '"';

  // Close open arrays and objects by tracking depth
  const stack: string[] = [];
  inString = false;
  for (let j = 0; j < result.length; j++) {
    const ch = result[j];
    if (ch === '\\' && inString) { j++; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === '{') stack.push('}');
    else if (ch === '[') stack.push(']');
    else if (ch === '}' || ch === ']') stack.pop();
  }
  // Close in reverse order
  while (stack.length > 0) result += stack.pop();
  return result;
}

interface ResumeAnalysisResult {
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

export default function ResumePageClient() {
  const [activeTab, setActiveTab] = useState<ResumeTabType>('analysis');
  const [hasResume, setHasResume] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; date: string } | null>(null);
  const [resumeBase64, setResumeBase64] = useState<string | null>(null);
  const [currentFileName, setCurrentFileName] = useState<string>('');
  const isAnalyzingRef = useRef(false);
  const { user } = useAuth();
  const supabase = createClient();

  const { response, isLoading, error, sendMessage } = useChat('OPEN_AI', 'gpt-4o', false);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  useEffect(() => {
    if (response && !isLoading && isAnalyzingRef.current) {
      isAnalyzingRef.current = false;
      try {
        // Robustly extract JSON: strip markdown fences, then find the outermost { } block
        let cleaned = response.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
        // Find the first '{' and last '}' to extract pure JSON object
        const start = cleaned.indexOf('{');
        const end = cleaned.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
          cleaned = cleaned.slice(start, end + 1);
        } else if (start !== -1) {
          // JSON may be truncated — attempt to repair it
          cleaned = repairTruncatedJson(cleaned.slice(start));
        }
        const parsed = JSON.parse(cleaned) as ResumeAnalysisResult;
        setAnalysisResult(parsed);
        setIsAnalyzing(false);
        toast.success('Resume analysis complete!');

        // Save scores to Supabase resumes table so dashboard KPIs update
        if (user) {
          const saveResumeData = async () => {
            // Deactivate previous active resumes
            await supabase
              .from('resumes')
              .update({ is_active: false })
              .eq('user_id', user.id)
              .eq('is_active', true);

            // Insert new resume record with scores
            const { error: insertError } = await supabase.from('resumes').insert({
              user_id: user.id,
              filename: currentFileName || 'resume.pdf',
              file_path: `resumes/${user.id}/${currentFileName || 'resume.pdf'}`,
              ats_score: parsed.atsScore,
              resume_score: parsed.resumeScore,
              status: 'analyzed',
              analysis_data: {
                overallFeedback: parsed.overallFeedback,
                strengths: parsed.strengths,
                improvements: parsed.improvements,
                criticalIssues: parsed.criticalIssues,
                matchedKeywords: parsed.matchedKeywords,
                missingKeywords: parsed.missingKeywords,
              },
              is_active: true,
            });

            if (insertError) {
              console.log('Resume save error:', insertError.message);
            }

            // Log analysis activity
            await supabase.from('activities').insert({
              user_id: user.id,
              activity_type: 'analysis',
              title: 'Resume analysis complete',
              detail: `ATS score: ${parsed.atsScore}/100 - Resume score: ${parsed.resumeScore}/100`,
            });
          };

          saveResumeData();
        }
      } catch (err) {
        console.error('Resume analysis parse error:', err, '\nRaw response:', response);
        setIsAnalyzing(false);
        toast.error('Analysis failed. Please try again.');
      }
    }
  }, [response, isLoading]);

  const handleUpload = async (file: File, base64: string) => {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    setCurrentFileName(file.name);
    setUploadedFile({
      name: file.name,
      size: `${sizeMB} MB`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    });
    setResumeBase64(base64);
    setHasResume(true);
    setAnalysisResult(null);
    setIsAnalyzing(true);
    isAnalyzingRef.current = true;

    const prompt = `Analyze this resume and provide a comprehensive ATS and quality assessment.

Return ONLY valid JSON with this exact structure:
{
  "atsScore": <0-100>,
  "resumeScore": <0-100>,
  "overallFeedback": "<2-3 sentence overall assessment>",
  "strengths": <count of strengths found>,
  "improvements": <count of improvements needed>,
  "criticalIssues": <count of critical issues>,
  "sections": [
    {
      "id": "sec-experience",
      "label": "Work Experience",
      "score": <0-100>,
      "status": "<good|fair|poor>",
      "issues": ["<issue 1>", "<issue 2>"],
      "suggestions": ["<suggestion 1>", "<suggestion 2>"]
    },
    {
      "id": "sec-education",
      "label": "Education",
      "score": <0-100>,
      "status": "<good|fair|poor>",
      "issues": [],
      "suggestions": []
    },
    {
      "id": "sec-skills",
      "label": "Skills Section",
      "score": <0-100>,
      "status": "<good|fair|poor>",
      "issues": [],
      "suggestions": []
    },
    {
      "id": "sec-summary",
      "label": "Professional Summary",
      "score": <0-100>,
      "status": "<good|fair|poor>",
      "issues": [],
      "suggestions": []
    },
    {
      "id": "sec-projects",
      "label": "Projects",
      "score": <0-100>,
      "status": "<good|fair|poor>",
      "issues": [],
      "suggestions": []
    },
    {
      "id": "sec-achievements",
      "label": "Achievements",
      "score": <0-100>,
      "status": "<good|fair|poor>",
      "issues": [],
      "suggestions": []
    }
  ],
  "matchedKeywords": ["<keyword1>", "<keyword2>"],
  "missingKeywords": [
    {"word": "<keyword>", "priority": "<critical|high|medium>"}
  ]
}`;

    sendMessage([
      { role: 'system', content: 'You are an expert ATS resume analyzer. Return only valid JSON.' },
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'file', file: { file_data: base64 } },
        ],
      },
    ], { temperature: 0.2, max_tokens: 4000 });
  };

  const tabs: { id: ResumeTabType; label: string }[] = [
    { id: 'analysis', label: 'AI Analysis' },
    { id: 'jd-match', label: 'JD Matching' },
    { id: 'skill-gap', label: 'Skill Gap' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Resume Intelligence</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
            AI-powered resume analysis, ATS optimization, and job matching
          </p>
        </div>
        <div className="flex rounded-xl p-1" style={{ background: 'var(--muted)' }}>
          {tabs.map((tab) => (
            <button
              key={`resume-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              suppressHydrationWarning
              style={{
                background: activeTab === tab.id ? 'var(--card)' : 'transparent',
                color: activeTab === tab.id ? 'var(--foreground)' : 'var(--muted-foreground)',
                boxShadow: activeTab === tab.id ? '0 1px 3px rgba(0,0,0,0.3)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 2xl:grid-cols-12 gap-5">
        <div className="xl:col-span-3 2xl:col-span-3">
          <ResumeUploadPanel
            hasResume={hasResume}
            onUpload={handleUpload}
            currentFile={uploadedFile}
          />
        </div>
        <div className="xl:col-span-9 2xl:col-span-9">
          {activeTab === 'analysis' && (
            <ResumeAnalysisPanel
              analysisResult={analysisResult}
              isAnalyzing={isAnalyzing || isLoading}
            />
          )}
          {activeTab === 'jd-match' && (
            <JobDescriptionPanel
              mode="jd-match"
              resumeBase64={resumeBase64}
            />
          )}
          {activeTab === 'skill-gap' && (
            <JobDescriptionPanel
              mode="skill-gap"
              resumeBase64={resumeBase64}
            />
          )}
        </div>
      </div>
    </div>
  );
}