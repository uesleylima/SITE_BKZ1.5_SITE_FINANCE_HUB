/**
 * Utility to calculate Score BKZ (0-10)
 */

export const calculateScoreBKZ = (opportunity, userProfile) => {
  if (!opportunity) return { score: 0, explanation: 'Sem dados' };

  // Base Components (0-2 each)
  // If data is missing, we assume a neutral 1.0 or extract from existing fields if available
  // In a real scenario, these would come directly from DB columns or expert analysis inputs.
  
  // 1. Valuation / Premium vs Risk (0-2)
  // Heuristic: If expected return is high relative to risk, score higher
  const expReturn = Number(opportunity.expected_return) || 0;
  const risk = Number(opportunity.risk) || 50;
  let valScore = 1.0;
  if (expReturn > 20 && risk < 40) valScore = 2.0;
  else if (expReturn > 15 && risk < 60) valScore = 1.5;
  else if (expReturn < 5 && risk > 30) valScore = 0.5;
  
  // 2. Margin of Safety / Downside (0-2)
  // Heuristic: Lower downside risk = higher score
  const downside = Number(opportunity.downside_risk) || (risk / 2); // estimate if missing
  let safetyScore = 1.0;
  if (downside < 10) safetyScore = 2.0;
  else if (downside < 20) safetyScore = 1.5;
  else if (downside > 40) safetyScore = 0.5;

  // 3. Quality / Consistency (0-2)
  const quality = Number(opportunity.quality_score) || 5; // 0-10 scale in DB
  let qualityScore = quality / 5; // normalize to 0-2
  
  // 4. Catalyst / Timing (0-2)
  // Check if catalyst_date is near
  let catalystScore = 1.0;
  if (opportunity.catalyst_date) {
    const now = new Date();
    const catDate = new Date(opportunity.catalyst_date);
    const diffTime = Math.abs(catDate - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 30) catalystScore = 2.0;
    else if (diffDays < 90) catalystScore = 1.5;
  }

  // 5. Liquidity / Execution (0-2)
  const liquidity = Number(opportunity.liquidity) || 50; // 0-100 scale
  let liquidityScore = 1.0;
  if (liquidity > 80) liquidityScore = 2.0;
  else if (liquidity > 50) liquidityScore = 1.5;
  else if (liquidity < 20) liquidityScore = 0.5;

  // Base Score (0-10)
  let rawScore = valScore + safetyScore + qualityScore + catalystScore + liquidityScore;

  // --- Adjustments ---
  const profile = userProfile?.risk_profile || 'Moderado';
  const objective = userProfile?.objective || 'Crescimento';

  // Profile Adjustment
  if (profile === 'Conservador') {
    // Penalize high risk / volatile assets
    if (risk > 60) rawScore *= 0.7; // 30% penalty
    if (opportunity.asset_class === 'Cripto') rawScore *= 0.5;
  } else if (profile === 'Arrojado') {
    // Bonus for high upside
    if (expReturn > 30) rawScore *= 1.1; // 10% bonus
  }

  // Objective Adjustment
  if (objective === 'Renda') {
     if (opportunity.thesis_category === 'Dividendos' || opportunity.thesis_category === 'Carrego') {
       rawScore *= 1.2;
     }
  } else if (objective === 'Proteção') {
     if (opportunity.thesis_category === 'Hedge' || opportunity.thesis_category === 'Proteção') {
       rawScore *= 1.2;
     }
  } else if (objective === 'Crescimento') {
     if (opportunity.thesis_category === 'Crescimento' || opportunity.thesis_category === 'Valor') {
       rawScore *= 1.1;
     }
  }

  // Clamp to 0-10
  const finalScore = Math.min(Math.max(rawScore, 0), 10).toFixed(1);

  return {
    score: finalScore,
    breakdown: {
      valuation: valScore,
      safety: safetyScore,
      quality: qualityScore,
      catalyst: catalystScore,
      liquidity: liquidityScore
    },
    explanation: `Score base: ${rawScore.toFixed(1)}. Ajustado por perfil (${profile}) e objetivo (${objective}).`
  };
};