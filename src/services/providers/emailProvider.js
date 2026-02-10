import { supabase } from '@/lib/customSupabaseClient';

// Mock Email Provider - In a real scenario, this would call an Edge Function
export const emailProvider = {
  async send(to, subject, template, variables) {
    console.log(`[Email Provider] Mock Sending to ${to}: ${subject}`);
    
    // Simulate API call
    // await supabase.functions.invoke('send-email', { body: { to, subject, template, variables } })
    
    return { success: true, messageId: 'mock-email-id-' + Date.now() };
  },

  async validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
};