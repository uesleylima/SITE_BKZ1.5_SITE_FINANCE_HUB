import React from 'react';
import { cn } from "@/lib/utils";
import { formatarMoeda } from "@/utils/financasUtils";
import { DollarSign, TrendingUp, Clock, Home, Briefcase, Wallet } from 'lucide-react';

const icons = {
  DollarSign,
  TrendingUp,
  Clock,
  Home,
  Briefcase,
  Wallet
};

const colorStyles = {
  cyan: {
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    text: "text-cyan-500",
    textLight: "text-cyan-400",
    iconBg: "bg-cyan-500/20"
  },
  blue: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    text: "text-blue-500",
    textLight: "text-blue-400",
    iconBg: "bg-blue-500/20"
  },
  green: {
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    text: "text-green-500",
    textLight: "text-green-400",
    iconBg: "bg-green-500/20"
  },
  orange: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    text: "text-orange-500",
    textLight: "text-orange-400",
    iconBg: "bg-orange-500/20"
  },
  purple: {
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    text: "text-purple-500",
    textLight: "text-purple-400",
    iconBg: "bg-purple-500/20"
  },
  emerald: {
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    text: "text-emerald-500",
    textLight: "text-emerald-400",
    iconBg: "bg-emerald-500/20"
  }
};

export default function CardResumoFinanceiro({ label, valor, icon, color = 'cyan' }) {
  const IconComponent = icons[icon] || DollarSign;
  const styles = colorStyles[color] || colorStyles.cyan;

  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-xl border p-5 shadow-lg transition-all duration-300 hover:shadow-2xl group",
        styles.bg,
        styles.border
      )}
    >
      {/* Decorative background element */}
      <div className={cn(
        "absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-10 blur-2xl transition-transform duration-500 group-hover:scale-150",
        styles.bg.replace('/10', '/30')
      )} />

      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className={cn(
            "text-xs font-bold uppercase tracking-wider flex items-center gap-2",
            styles.text
          )}>
            {label}
          </span>
          <div className={cn(
            "p-2 rounded-lg transition-colors",
            styles.iconBg
          )}>
            <IconComponent className={cn("w-4 h-4", styles.textLight)} />
          </div>
        </div>

        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            {formatarMoeda(valor)}
          </h3>
        </div>
      </div>
    </div>
  );
}