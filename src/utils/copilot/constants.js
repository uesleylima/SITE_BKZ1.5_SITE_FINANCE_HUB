export const COPILOT_STATUS = {
  DISCOVERED: 'discovered',
  PENDING_REVIEW: 'pending_review',
  EXTRACTED: 'extracted',
  NORMALIZED: 'normalized',
  VALIDATED: 'validated',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PUBLISHED: 'published'
};

export const SOURCES = {
  BTG: { id: 'btg', name: 'BTG Pactual', color: '#003399' },
  SAFRA: { id: 'safra', name: 'Safra', color: '#D4AF37' },
  XP: { id: 'xp', name: 'XP Investimentos', color: '#000000' },
  NUBANK: { id: 'nubank', name: 'Nubank', color: '#820AD1' },
  C6: { id: 'c6', name: 'C6 Bank', color: '#242424' },
  WIZARD: { id: 'wizard', name: 'Wizard Investimentos', color: '#0f3460' }
};

export const CONFIDENCE_THRESHOLDS = {
  HIGH: 90,
  MEDIUM: 70,
  LOW: 50
};