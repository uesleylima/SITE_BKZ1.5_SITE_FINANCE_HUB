import { calculateScoreBKZ } from './scoreBKZ';
import { checkCompatibility } from './compatibilityChecker';

/**
 * Normalizes raw Supabase opportunity data to BKZ Standard Format
 */
export const normalizeOpportunity = (rawOpp, userProfile) => {
  if (!rawOpp) return null;

  // 1. Basic Fields Normalization
  const normalized = {
    ...rawOpp,
    risk: Number(rawOpp.risk) || 50,
    liquidity: Number(rawOpp.liquidity) || 50,
    expected_return: Number(rawOpp.expected_return) || 0,
    downside_risk: Number(rawOpp.downside_risk) || 0,
    quality_score: Number(rawOpp.quality_score) || 5,
    
    // Ensure Enums / Strings
    asset_class: rawOpp.asset_class || 'Outros',
    house: rawOpp.house || 'BKZ',
    thesis_category: rawOpp.thesis_category || 'Geral',
    conviction_level: rawOpp.conviction_level || 'Média',
    
    // Arrays
    catalysts: Array.isArray(rawOpp.catalysts) ? rawOpp.catalysts : [],
    risks: Array.isArray(rawOpp.risks) ? rawOpp.risks : [],
    tags: Array.isArray(rawOpp.tags) ? rawOpp.tags : [],
  };

  // 2. Calculate Score BKZ dynamically
  // Note: We calculate this on the fly to adapt to the User's Profile
  const scoreData = calculateScoreBKZ(normalized, userProfile);
  normalized.bkz_score = scoreData.score;
  normalized.bkz_score_details = scoreData.breakdown;
  normalized.bkz_explanation = scoreData.explanation;

  // 3. Calculate Compatibility dynamically
  const compatibilityData = checkCompatibility(normalized, userProfile);
  normalized.compatibility_status = compatibilityData.status; // Compatível, Atenção, Não Compatível
  normalized.compatibility_color = compatibilityData.color;
  normalized.compatibility_text_color = compatibilityData.textColor;
  normalized.compatibility_explanation = compatibilityData.explanation;

  // 4. Formatted Display Values
  normalized.formatted_return = `+${normalized.expected_return}%`;
  normalized.formatted_risk = `${normalized.risk}/100`;

  return normalized;
};