import { autoSyncService } from './autoSync';

/**
 * Simple interval-based scheduler for client-side
 * Note: Real production scheduling should happen on backend (Supabase Cron)
 */
export const syncScheduler = {
  intervalId: null,

  startSchedule(intervalMinutes = 60) {
    if (this.intervalId) clearInterval(this.intervalId);
    
    console.log(`Sync Scheduler started. Interval: ${intervalMinutes} min`);
    
    this.intervalId = setInterval(() => {
      console.log("Executing Scheduled Sync...");
      autoSyncService.startFullSync();
    }, intervalMinutes * 60 * 1000);
  },

  stopSchedule() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Sync Scheduler stopped.");
    }
  }
};