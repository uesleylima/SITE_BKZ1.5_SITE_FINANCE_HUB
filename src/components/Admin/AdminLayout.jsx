import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminLayout = ({ children, title, subtitle }) => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 border-b border-white/10 pb-6"
        >
          <div className="bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
            <ShieldCheck className="h-8 w-8 text-amber-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="text-amber-500">Admin:</span> {title}
            </h1>
            <p className="text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </motion.div>
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          {children}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminLayout;