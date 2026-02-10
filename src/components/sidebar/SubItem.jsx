import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function SubItem({
  icon: Icon,
  label,
  to,
  onClick,
  isActive = false
}) {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else if (to) {
      navigate(to);
    }
  };

  const baseStyles = "w-full flex items-center gap-2.5 px-3 h-9 rounded-lg border transition-all duration-200 text-left";
  
  const defaultStyles = "bg-white border-transparent text-[#1D3447] hover:bg-[rgba(0,162,221,0.08)]";
  const activeStyles = "bg-[#C2E2EE] border-[#91D2E9] text-[#1D3447]";
  
  const containerStyles = isActive ? activeStyles : defaultStyles;
  const iconColor = isActive ? "#00A2DD" : "#667481";

  return (
    <button
      onClick={handleClick}
      className={`${baseStyles} ${containerStyles} relative group ml-4 w-[calc(100%-1rem)]`}
    >
      {/* Active bar (left) */}
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-[80%] bg-[#00A2DD] rounded-r-full"></div>
      )}

      {/* Content */}
      <div className="flex items-center gap-2.5 pl-1 overflow-hidden">
        {Icon && <Icon size={16} color={iconColor} strokeWidth={1.75} className="shrink-0" />}
        <span className="font-montserrat font-600 text-sm leading-tight truncate">
          {label}
        </span>
      </div>
    </button>
  );
}