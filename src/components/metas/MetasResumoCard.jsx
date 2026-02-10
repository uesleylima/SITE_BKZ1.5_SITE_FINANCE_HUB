
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { formatCurrency, formatMetricValue } from '@/utils/formatters';

const AnimatedNumber = ({ value, isCurrency = false }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();
    const end = Number(value) || 0;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); // easeOutQuart
      
      const current = start + (end - start) * ease;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);

  return (
    <span className="metric-value">
      {isCurrency ? formatCurrency(displayValue) : formatMetricValue(Math.round(displayValue))}
    </span>
  );
};

const MetasResumoCard = React.memo(({ 
  icon: Icon, 
  title, 
  value, 
  subtitle, 
  color = "emerald", 
  isCurrency = false,
  delay = 0 
}) => {
  const colorStyles = {
    emerald: {
      bg: "from-emerald-950/40 to-slate-900/60",
      border: "border-emerald-500/20 group-hover:border-emerald-500/50",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
      text: "text-emerald-500",
      shadow: "shadow-emerald-900/20"
    },
    blue: {
      bg: "from-blue-950/40 to-slate-900/60",
      border: "border-blue-500/20 group-hover:border-blue-500/50",
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-400",
      text: "text-blue-500",
      shadow: "shadow-blue-900/20"
    },
    yellow: {
      bg: "from-yellow-950/40 to-slate-900/60",
      border: "border-yellow-500/20 group-hover:border-yellow-500/50",
      iconBg: "bg-yellow-500/10",
      iconColor: "text-yellow-400",
      text: "text-yellow-500",
      shadow: "shadow-yellow-900/20"
    },
    purple: {
      bg: "from-purple-950/40 to-slate-900/60",
      border: "border-purple-500/20 group-hover:border-purple-500/50",
      iconBg: "bg-purple-500/10",
      iconColor: "text-purple-400",
      text: "text-purple-500",
      shadow: "shadow-purple-900/20"
    }
  };

  const currentStyle = colorStyles[color] || colorStyles.emerald;
  const displayLabel = isCurrency ? formatCurrency(value) : formatMetricValue(value);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ scale: 1.05, y: -5 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl p-5 border backdrop-blur-md transition-all duration-300",
        `bg-gradient-to-br ${currentStyle.bg} ${currentStyle.border} ${currentStyle.shadow}`
      )}
      aria-label={`${title}: ${displayLabel}`}
      role="region"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity group-hover:opacity-100 opacity-50 pointer-events-none" />
      
      <header className="flex justify-between items-start mb-4 relative z-10">
        <div className={cn("p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110", currentStyle.iconBg)}>
          <Icon className={cn("w-6 h-6", currentStyle.iconColor)} aria-hidden="true" />
        </div>
        <div className="flex h-2 w-2 relative">
          <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", currentStyle.iconColor.replace('text-', 'bg-'))}></span>
          <span className={cn("relative inline-flex rounded-full h-2 w-2", currentStyle.iconColor.replace('text-', 'bg-'))}></span>
        </div>
      </header>

      <div className="relative z-10">
        <div className="text-3xl font-bold text-white mb-1 tracking-tight">
          <AnimatedNumber value={value} isCurrency={isCurrency} />
        </div>
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
          {title}
        </div>
        {subtitle && (
          <p className="text-[10px] text-slate-500 truncate">
            {subtitle}
          </p>
        )}
      </div>
    </motion.article>
  );
});

export default MetasResumoCard;
