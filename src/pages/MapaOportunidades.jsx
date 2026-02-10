import React from 'react';
import MapaOportunidadesGrid from '@/components/MapaOportunidadesGrid';

export default function MapaOportunidadesPage() {
  return (
    <div className="h-screen w-full bg-[#0f172a] text-white overflow-hidden flex flex-col">
       {/* Note: TopBar is usually rendered in App layout, so we just render the grid content here */}
       <MapaOportunidadesGrid />
    </div>
  );
}