import React from 'react'; // Added React import
import { Link, useLocation } from 'react-router-dom';

export default function SidebarButtonItem({
  icon: Icon,
  label,
  href,
  isNested = false
}) {
  const location = useLocation();
  const isActive = location.pathname === href;

  return (
    <Link
      to={href}
      className={`w-full px-4 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center gap-3 text-sm ${
        isActive
          ? 'bg-blue-300 text-slate-900 border-l-4 border-blue-500 shadow-md'
          : 'bg-blue-50 text-slate-700 hover:bg-blue-100 border-l-4 border-transparent hover:border-blue-400'
      }`}
    >
      {Icon && <Icon className="w-4 h-4 flex-shrink-0 text-blue-600" />}
      <span>{label}</span>
    </Link>
  );
}