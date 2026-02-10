/**
 * Service to handle opportunity logic and complex filtering
 */

export const opportunityService = {
  
  /**
   * Filter opportunities based on Dream Map (Mapa de Sonhos)
   * Checks if any of the selected dreams are present in the opportunity's dream_map array
   */
  filterByDreamMap(opportunities, selectedDreams) {
    if (!selectedDreams || selectedDreams.length === 0) return opportunities;
    
    return opportunities.filter(opp => {
      const oppDreams = Array.isArray(opp.dream_map) ? opp.dream_map : [];
      // Check for intersection: if any selected dream matches any opportunity dream
      return selectedDreams.some(dream => oppDreams.includes(dream));
    });
  },

  /**
   * Filter by Risk & Return combinations
   * Format of filter strings: "Baixo-Baixo", "Alto-Médio" (Risk-Return)
   */
  filterByRiskReturn(opportunities, selectedCombinations) {
    if (!selectedCombinations || selectedCombinations.length === 0) return opportunities;

    return opportunities.filter(opp => {
      const riskLevel = this.getRiskLevel(opp.risk);
      const returnLevel = this.getReturnLevel(opp.expected_return);
      const combo = `${riskLevel}-${returnLevel}`; // e.g. "Baixo-Alto"
      
      return selectedCombinations.includes(combo);
    });
  },

  /**
   * Helper to categorize Risk (0-100)
   */
  getRiskLevel(riskVal) {
    const r = Number(riskVal) || 50;
    if (r <= 33) return 'Baixo';
    if (r <= 66) return 'Médio';
    return 'Alto';
  },

  /**
   * Helper to categorize Return (%)
   */
  getReturnLevel(returnVal) {
    const r = Number(returnVal) || 0;
    if (r <= 10) return 'Baixo';
    if (r <= 25) return 'Médio';
    return 'Alto';
  },

  /**
   * Main filter orchestrator (can be used if moving logic out of component)
   */
  filterOpportunities(opportunities, filters) {
    let filtered = [...opportunities];

    // 1. Search
    if (filters.search) {
      const s = filters.search.toLowerCase();
      filtered = filtered.filter(o => 
        o.ticker.toLowerCase().includes(s) || 
        o.company.toLowerCase().includes(s)
      );
    }

    // 2. Arrays
    if (filters.theses?.length) filtered = filtered.filter(o => filters.theses.includes(o.thesis_category));
    if (filters.houses?.length) filtered = filtered.filter(o => filters.houses.includes(o.house));
    if (filters.classes?.length) filtered = filtered.filter(o => filters.classes.includes(o.asset_class));

    // 3. Ranges
    if (filters.scoreRange) {
      filtered = filtered.filter(o => o.bkz_score >= filters.scoreRange[0] && o.bkz_score <= filters.scoreRange[1]);
    }

    // 4. Special Toggles
    if (filters.onlyFeatured) filtered = filtered.filter(o => o.is_featured);

    // 5. New Filters
    filtered = this.filterByDreamMap(filtered, filters.dreamMap);
    filtered = this.filterByRiskReturn(filtered, filters.riskReturn);

    return filtered;
  }
};