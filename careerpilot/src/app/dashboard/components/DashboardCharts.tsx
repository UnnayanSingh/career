'use client';
import React from 'react';
import ScoreTrendChart from './charts/ScoreTrendChart';
import WeeklyActivityChart from './charts/WeeklyActivityChart';
import SkillDistributionChart from './charts/SkillDistributionChart';

export default function DashboardCharts() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-5 gap-4">
        <div className="lg:col-span-3 xl:col-span-3 2xl:col-span-3">
          <ScoreTrendChart />
        </div>
        <div className="lg:col-span-2 xl:col-span-2 2xl:col-span-2">
          <SkillDistributionChart />
        </div>
      </div>
      <WeeklyActivityChart />
    </div>
  );
}