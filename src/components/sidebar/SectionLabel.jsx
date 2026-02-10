import React from 'react';

export default function SectionLabel({ label }) {
  return (
    <div className="px-3 py-3 mt-4 mb-2">
      <div className="flex items-center gap-3">
        <h3 className="font-montserrat font-600 text-[10px] uppercase tracking-[0.12em] text-[#667481] leading-tight whitespace-nowrap">
          {label}
        </h3>
        <div className="flex-1 h-px bg-[#D9E3E8]"></div>
      </div>
    </div>
  );
}