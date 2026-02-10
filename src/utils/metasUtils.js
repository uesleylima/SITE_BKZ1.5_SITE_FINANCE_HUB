
import { 
  Target, Car, Home, Plane, GraduationCap, Wallet, 
  PiggyBank, Briefcase, Heart, Star, TrendingUp, DollarSign,
  Smartphone, Monitor, Shield, Trophy
} from 'lucide-react';

export const metasUtils = {
  calculateProgress: (current, total) => {
    if (!total || total === 0) return 0;
    const progress = (Number(current) / Number(total)) * 100;
    return Math.min(Math.max(progress, 0), 100);
  },

  calculateFaltam: (current, total) => {
    const diff = Number(total) - Number(current);
    return Math.max(diff, 0);
  },

  formatCurrency: (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  },

  determineCategoria: (meses) => {
    const m = Number(meses);
    if (m <= 12) return 'Curto Prazo';
    if (m <= 60) return 'Médio Prazo';
    return 'Longo Prazo';
  },

  getCategoriaColor: (categoria) => {
    switch (categoria) {
      case 'Curto Prazo': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      case 'Médio Prazo': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800';
      case 'Longo Prazo': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      default: return 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  },
  
  getCategoriaBadgeColor: (categoria) => {
    switch (categoria) {
      case 'Curto Prazo': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300';
      case 'Médio Prazo': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300';
      case 'Longo Prazo': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  },

  getIconComponent: (iconName) => {
    const icons = {
      Target, Car, Home, Plane, GraduationCap, Wallet,
      PiggyBank, Briefcase, Heart, Star, TrendingUp, DollarSign,
      Smartphone, Monitor, Shield, Trophy
    };
    return icons[iconName] || Target;
  },

  // Maps simplified category names to deadline ranges (months)
  getPrazoRange: (categoria) => {
    switch(categoria) {
      case 'Curto Prazo': return { min: 1, max: 12, default: 6 };
      case 'Médio Prazo': return { min: 13, max: 60, default: 36 };
      case 'Longo Prazo': return { min: 61, max: 360, default: 120 };
      default: return { min: 1, max: 120, default: 12 };
    }
  }
};
