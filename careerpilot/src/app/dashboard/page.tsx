import React from 'react';
import AppLayout from '@/components/AppLayout';
import DashboardWelcome from './components/DashboardWelcome';
import KPIBentoGrid from './components/KPIBentoGrid';
import DashboardCharts from './components/DashboardCharts';
import QuickActionsPanel from './components/QuickActionsPanel';
import RecentActivityFeed from './components/RecentActivityFeed';
import AIInsightCard from './components/AIInsightCard';

export default function DashboardPage() {
  return (
    <AppLayout activePath="/dashboard">
      <div className="space-y-6">
        <DashboardWelcome />
        <KPIBentoGrid />
        <div className="grid grid-cols-1 xl:grid-cols-3 2xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 2xl:col-span-2 space-y-6">
            <DashboardCharts />
          </div>
          <div className="space-y-6">
            <QuickActionsPanel />
            <AIInsightCard />
          </div>
        </div>
        <RecentActivityFeed />
      </div>
    </AppLayout>
  );
}