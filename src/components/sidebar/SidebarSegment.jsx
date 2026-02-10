import React from 'react';
import { useLocation } from 'react-router-dom';
import SidebarItem from './SidebarItem';
import CollapsiblePhase from './CollapsiblePhase';

// Utility to verify permissions
const checkPermission = (userRole, requiredRole) => {
  if (!requiredRole) return true;
  if (userRole === 'admin') return true;
  return userRole === requiredRole;
};

const SidebarSegment = ({ 
  segment, 
  userRole, 
  onItemClick, 
  variant = 'default' 
}) => {
  const location = useLocation();

  if (segment.title === "PRIMEIROS PASSOS" || segment.id === 'primeiros-passos') {
      return (
        <div className="mb-2">
           <SidebarItem 
             label="PRIMEIROS PASSOS" 
             path="#" 
             onClick={onItemClick}
             isLightBackground={variant === 'light'}
           />
        </div>
      );
  }

  // Filter items based on roles
  const visibleItems = segment.items?.filter(item => 
    !item.hidden && checkPermission(userRole, item.requiredRole)
  );

  if (!visibleItems || visibleItems.length === 0) {
    return null;
  }

  const isLight = variant === 'light';
  const headerColorClass = isLight 
    ? "text-blue-900" 
    : "text-slate-400"; 

  return (
    <div className="mb-6">
      {segment.title && segment.title !== "PRIMEIROS PASSOS" && (
        <h3 className={`px-4 mb-2 text-xs font-bold uppercase tracking-wider ${headerColorClass}`}>
          {segment.title}
        </h3>
      )}

      <div className="space-y-1">
        {visibleItems.map((item, index) => {
          if (item.items && item.items.length > 0) {
            return (
              <CollapsiblePhase
                key={index}
                title={item.label}
                icon={item.icon}
                items={item.items}
                // CHANGED: Explicitly set defaultOpen to false to ensure all sections start collapsed
                defaultOpen={false} 
                onClick={onItemClick}
                isLightBackground={isLight}
                headerColor={isLight ? "text-slate-700 hover:bg-slate-100" : "text-slate-300 hover:bg-slate-800"}
              />
            );
          }

          return (
            <SidebarItem
              key={index}
              {...item}
              onClick={onItemClick}
              isLightBackground={isLight}
            />
          );
        })}
      </div>
    </div>
  );
};

export default SidebarSegment;