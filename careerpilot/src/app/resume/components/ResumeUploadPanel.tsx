'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Trash2, Download, RefreshCw, Clock, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface ResumeVersion {
  id: string;
  filename: string;
  uploadDate: string;
  atsScore: number;
  resumeScore: number;
  status: 'analyzed' | 'processing' | 'failed';
  size: string;
  version: number;
  filePath?: string;
}

interface ResumeUploadPanelProps {
  hasResume: boolean;
  onUpload: (file: File, base64: string) => void;
  currentFile?: { name: string; size: string; date: string } | null;
  onResumeUploaded?: (resumeId: string) => void;
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
}

export default function ResumeUploadPanel({ hasResume, onUpload, currentFile, onResumeUploaded }: ResumeUploadPanelProps) {
  const { user } = useAuth();
  const supabase = createClient();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [history, setHistory] = useState<ResumeVersion[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    if (!user) return;
    setIsLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) {
        console.log('Resume history fetch error:', error.message);
        return;
      }
      const mapped: ResumeVersion[] = (data || []).map(r => ({
        id: r.id,
        filename: r.filename,
        uploadDate: new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        atsScore: r.ats_score || 0,
        resumeScore: r.resume_score || 0,
        status: r.status as 'analyzed' | 'processing' | 'failed',
        size: r.file_size || '',
        version: r.version || 1,
        filePath: r.file_path,
      }));
      setHistory(mapped);
      if (mapped.length > 0) setSelectedVersion(mapped[0].id);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) await processFile(file);
  };

  const processFile = async (file: File) => {
    if (!file.name.match(/\.(pdf|docx)$/i)) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File must be under 10MB');
      return;
    }
    if (!user) {
      toast.error('Please sign in to upload a resume');
      return;
    }
    setIsUploading(true);
    try {
      const base64 = await fileToBase64(file);
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      const filePath = `${user.id}/${Date.now()}_${file.name}`;

      // Upload to Supabase Storage
      const { error: storageError } = await supabase.storage
        .from('resumes')
        .upload(filePath, file, { upsert: false });

      if (storageError) {
        console.log('Storage upload error:', storageError.message);
        toast.error('Failed to upload file. Please try again.');
        return;
      }

      // Save resume record
      const nextVersion = history.length + 1;
      const { data: resumeData, error: dbError } = await supabase
        .from('resumes')
        .insert({
          user_id: user.id,
          filename: file.name,
          file_path: filePath,
          file_size: `${sizeMB} MB`,
          version: nextVersion,
          status: 'processing',
        })
        .select()
        .single();

      if (dbError) {
        console.log('Resume DB insert error:', dbError.message);
      }

      // Log activity
      await supabase.from('activities').insert({
        user_id: user.id,
        activity_type: 'upload',
        title: 'New resume uploaded',
        detail: `${file.name} — ${sizeMB} MB`,
      });

      await fetchHistory();
      onUpload(file, base64);
      if (resumeData && onResumeUploaded) onResumeUploaded(resumeData.id);
      toast.success('Resume uploaded successfully!');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
  };

  const handleDelete = async (id: string, filePath?: string) => {
    if (!user) return;
    if (filePath) {
      await supabase.storage.from('resumes').remove([filePath]);
    }
    const { error } = await supabase.from('resumes').delete().eq('id', id).eq('user_id', user.id);
    if (!error) {
      toast.success('Resume deleted');
      await fetchHistory();
    }
  };

  const handleDownload = async (filePath?: string, filename?: string) => {
    if (!filePath) return;
    const { data, error } = await supabase.storage.from('resumes').download(filePath);
    if (error || !data) {
      toast.error('Download failed');
      return;
    }
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'resume';
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusIcon = (status: ResumeVersion['status']) => {
    if (status === 'analyzed') return <CheckCircle2 size={12} style={{ color: 'var(--positive)' }} />;
    if (status === 'processing') return <Clock size={12} style={{ color: 'var(--warning)' }} />;
    return <AlertTriangle size={12} style={{ color: 'var(--negative)' }} />;
  };

  const activeResume = history[0];
  const displayFile = currentFile || (activeResume ? { name: activeResume.filename, size: activeResume.size, date: activeResume.uploadDate } : null);

  return (
    <div className="space-y-4">
      {/* Upload zone */}
      <div
        className={`drop-zone p-5 text-center cursor-pointer ${isDragging ? 'drag-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input ref={fileInputRef} type="file" accept=".pdf,.docx" className="hidden" onChange={handleFileChange} />
        {isUploading ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--primary)' }}>Uploading & parsing...</p>
          </div>
        ) : (
          <div className="py-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(110,231,183,0.1)', border: '1px solid rgba(110,231,183,0.2)' }}>
              <Upload size={22} style={{ color: 'var(--primary)' }} />
            </div>
            <p className="text-sm font-semibold mb-1">Drop your resume here</p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>PDF or DOCX · Max 10 MB</p>
            <p className="text-xs mt-2 font-medium" style={{ color: 'var(--primary)' }}>or click to browse</p>
          </div>
        )}
      </div>

      {/* Current resume */}
      {(hasResume || displayFile) && displayFile && (
        <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold section-label">Current Resume</p>
            <span className="badge-positive">Active</span>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(110,231,183,0.1)', border: '1px solid rgba(110,231,183,0.2)' }}>
              <FileText size={16} style={{ color: 'var(--positive)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{displayFile.name}</p>
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{displayFile.size} · {displayFile.date}</p>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button suppressHydrationWarning onClick={() => handleDownload(activeResume?.filePath, activeResume?.filename)} className="btn-ghost flex-1 text-xs py-1.5"><Download size={13} />Download</button>
            <button suppressHydrationWarning onClick={() => fileInputRef.current?.click()} className="btn-ghost flex-1 text-xs py-1.5"><RefreshCw size={13} />Replace</button>
            {activeResume && (
              <button suppressHydrationWarning onClick={() => handleDelete(activeResume.id, activeResume.filePath)} className="btn-ghost btn-ghost-danger text-xs py-1.5 px-2" style={{ color: 'var(--negative)' }}><Trash2 size={13} /></button>
            )}
          </div>
        </div>
      )}

      {/* Version history */}
      <div className="rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <p className="text-xs font-semibold">Version History</p>
          <span className="section-label">{history.length} versions</span>
        </div>
        {isLoadingHistory ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={20} className="animate-spin" style={{ color: 'var(--muted-foreground)' }} />
          </div>
        ) : history.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No resumes uploaded yet</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {history.map((rv) => (
              <button
                key={rv.id}
                suppressHydrationWarning
                onClick={() => setSelectedVersion(rv.id)}
                className={`w-full px-4 py-3 text-left transition-colors duration-150 resume-version-btn${selectedVersion === rv.id ? ' resume-version-btn-active' : ''}`}
                style={{ borderLeft: selectedVersion === rv.id ? '2px solid var(--primary)' : '2px solid transparent' }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {statusIcon(rv.status)}
                    <span className="text-xs font-medium">v{rv.version}</span>
                  </div>
                  <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--positive)' }}>{rv.atsScore || '—'}</span>
                </div>
                <p className="text-xs truncate" style={{ color: 'var(--muted-foreground)' }}>{rv.filename}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)', fontSize: '10px' }}>{rv.uploadDate}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}