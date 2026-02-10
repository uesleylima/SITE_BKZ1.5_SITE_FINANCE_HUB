import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function SidebarItem({
  icon: Icon,
  label,
  href,
  path, // Accepting path as alias for href or direct path prop
  onClick,
  isActive: propIsActive,
  isFeatured = false,
  showBadge = false,
  children,
  isOpen = false,
  onToggle
}) {
  const [internalOpen, setInternalOpen] = useState(isOpen);
  const location = useLocation();
  const open = onToggle ? isOpen : internalOpen;
  const toggleOpen = onToggle ? onToggle : () => setInternalOpen(!internalOpen);

  const hasChildren = children && children.length > 0;
  const itemPath = href || path;

  // Determine active state: Use prop if provided, otherwise calculate from location
  const isCalculatedActive = itemPath 
    ? (location.pathname === itemPath || (itemPath !== '/' && itemPath !== '/dashboard' && location.pathname.startsWith(itemPath)))
    : false;

  const isActive = propIsActive !== undefined ? propIsActive : isCalculatedActive;

  // Base styles
  const baseStyles = "w-full flex items-center justify-between px-3 h-11 rounded-xl border transition-all duration-200";
  
  // Colors
  const defaultStyles = "bg-white border-[#D9E3E8] text-[#1D3447] hover:bg-[rgba(0,162,221,0.08)]";
  const activeStyles = "bg-[#C2E2EE] border-[#91D2E9] text-[#1D3447]";
  const featuredStyles = "bg-[#C2E2EE] border-[#91D2E9] text-[#1D3447]";
  
  const containerStyles = isActive || (isFeatured && open) ? activeStyles : defaultStyles;

  // Icon color
  const iconColor = isActive || (isFeatured && open) ? "#00A2DD" : "#667481";

  const handleClick = () => {
    if (hasChildren) {
      toggleOpen();
    } else if (onClick) {
      onClick();
    }
  };

  const Component = itemPath && !hasChildren ? 'a' : 'button';

  return (
    <div className="space-y-0 w-full">
      {/* Main Button */}
      <Component
        onClick={handleClick}
        href={Component === 'a' ? itemPath : undefined}
        className={`${baseStyles} ${containerStyles} relative group cursor-pointer block no-underline`}
      >
        {/* Active bar (left) */}
        {(isActive || (isFeatured && open)) && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-[80%] bg-[#00A2DD] rounded-r-full"></div>
        )}

        {/* Content */}
        <div className="flex items-center gap-2.5 pl-1 overflow-hidden w-full">
          {Icon && <Icon size={18} color={iconColor} strokeWidth={1.75} className="shrink-0" />}
          <span className="font-raleway font-600 text-sm leading-tight truncate">
            {label}
          </span>
        </div>

        {/* Badge + Chevron */}
        <div className="flex items-center gap-2 shrink-0">
          {showBadge && (
            <span className="px-2 py-1 bg-[#00A2DD] text-white text-[10px] font-montserrat font-600 rounded-full whitespace-nowrap shadow-sm hidden sm:inline-block">
              Comece aqui
            </span>
          )}
          {hasChildren && (
            <div className="transition-transform duration-300" style={{
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)'
            }}>
              <ChevronDown size={18} color={iconColor} strokeWidth={1.75} />
            </div>
          )}
        </div>
      </Component>

      {/* Children (accordion content) */}
      {hasChildren && open && (
        <div className="mt-1 space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
          {children}
        </div>
      )}
    </div>
  );
}