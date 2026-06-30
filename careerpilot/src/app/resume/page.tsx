import React from 'react';
import AppLayout from '@/components/AppLayout';
import ResumePageClient from './components/ResumePageClient';

export default function ResumePage() {
  return (
    <AppLayout activePath="/resume">
      <ResumePageClient />
    </AppLayout>
  );
}