import React from 'react';
import { cn } from '@/lib/utils';

const TradeGridLayout = ({ chart, video, children, className }) => {
  return (
    <div className={cn("space-y-6", className)}>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column - Chart (60%) */}
        <div className="lg:col-span-3 h-full min-h-[400px]">
          {chart}
        </div>
        
        {/* Right Column - Video (40%) */}
        <div className="lg:col-span-2 h-full min-h-[400px]">
          {video}
        </div>
      </div>
      
      {/* Bottom Section - Information/Content */}
      <div className="w-full">
        {children}
      </div>
    </div>
  );
};

export default TradeGridLayout;