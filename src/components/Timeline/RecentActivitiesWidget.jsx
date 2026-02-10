import React from 'react';
import Timeline from './Timeline';

export default function RecentActivitiesWidget() {
  return (
    <div className="h-[500px]">
       <Timeline simplified limit={5} />
    </div>
  );
}