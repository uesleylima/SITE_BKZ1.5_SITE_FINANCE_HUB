import { supabase } from '@/lib/customSupabaseClient';

class ValidationService {
  /**
   * Validate generic text input
   */
  validateGenericText(value, fieldName) {
    if (!value || value.trim().length === 0) {
      return { isValid: false, error: `${fieldName} é obrigatório.` };
    }
    if (value.trim().length < 2) {
      return { isValid: false, error: `${fieldName} deve ter pelo menos 2 caracteres.` };
    }
    return { isValid: true };
  }

  /**
   * Validate age input
   */
  validateAge(value) {
    if (!value) {
      return { isValid: false, error: 'Idade é obrigatória.' };
    }
    const age = parseInt(value, 10);
    if (isNaN(age) || age < 18 || age > 120) {
      return { isValid: false, error: 'Idade deve ser um número válido entre 18 e 120.' };
    }
    return { isValid: true };
  }

  /**
   * Validate marital status
   */
  validateEstadoCivil(value) {
    if (!value) {
      return { isValid: false, error: 'Estado civil é obrigatório.' };
    }
    return { isValid: true };
  }

  /**
   * Validate work type
   */
  validateTipoTrabalho(value) {
    if (!value) {
      return { isValid: false, error: 'Tipo de trabalho é obrigatório.' };
    }
    return { isValid: true };
  }

  /**
   * Validate financial goal amount
   */
  validateMeta(value) {
    if (!value) {
      return { isValid: false, error: 'Valor da meta é obrigatório.' };
    }
    // Basic check if it contains numbers
    if (!/\d/.test(value)) {
      return { isValid: false, error: 'Valor da meta deve conter números.' };
    }
    return { isValid: true };
  }

  /**
   * Validate time horizon
   */
  validatePrazo(value) {
    if (!value) {
      return { isValid: false, error: 'Prazo é obrigatório.' };
    }
    return { isValid: true };
  }

  /**
   * Validate income range
   */
  validateRenda(value) {
    if (!value) {
      return { isValid: false, error: 'Faixa de renda é obrigatória.' };
    }
    return { isValid: true };
  }

  /**
   * Validate risk profile
   */
  validatePerfilRisco(value) {
    if (!value) {
      return { isValid: false, error: 'Perfil de risco é obrigatório.' };
    }
    return { isValid: true };
  }

  /**
   * Validate a normalized discovery
   * Checks for inconsistencies and anomalies
   */
  async validateDiscovery(discoveryId) {
    try {
      console.log('[Validation] Starting validation for:', discoveryId);

      // Get discovery with extraction
      const { data: discovery, error: fetchError } = await supabase
        .from('copilot_discoveries')
        .select(`
          *,
          copilot_extractions(*)
        `)
        .eq('id', discoveryId)
        .single();

      if (fetchError) {
        throw new Error(`Erro ao buscar descoberta: ${fetchError.message}`);
      }

      // Handle array or object structure for extractions
      let extraction = null;
      if (Array.isArray(discovery.copilot_extractions) && discovery.copilot_extractions.length > 0) {
          extraction = discovery.copilot_extractions[0];
      } else if (discovery.copilot_extractions && !Array.isArray(discovery.copilot_extractions)) {
          extraction = discovery.copilot_extractions;
      }

      if (!extraction) {
        throw new Error('Nenhum dado de extração encontrado');
      }

      const normalized = extraction.normalized_data;
      if (!normalized) {
        throw new Error('Nenhum dado normalizado encontrado');
      }

      console.log('[Validation] Normalized data to validate:', normalized);

      // Run all validations
      const validations = {
        basic: this.validateBasicData(normalized),
        prices: this.validatePrices(normalized),
        returns: this.validateReturns(normalized),
        risk: this.validateRisk(normalized),
        consensus: this.validateConsensus(normalized),
        thesis: this.validateThesis(normalized),
        consistency: this.validateConsistency(normalized)
      };

      console.log('[Validation] Validations run:', validations);

      // Compile results
      const validationResult = this.compileValidationResult(validations);
      console.log('[Validation] Final Result:', validationResult);

      // Update extraction with validation data
      const { error: updateError } = await supabase
        .from('copilot_extractions')
        .update({
          validation_result: validationResult,
          validation_status: validationResult.status,
          validation_issues: validationResult.issues,
          validation_warnings: validationResult.warnings,
          validation_suggestions: validationResult.suggestions,
          validated_at: new Date().toISOString()
        })
        .eq('id', extraction.id);

      if (updateError) {
        throw new Error(`Erro ao atualizar extração: ${updateError.message}`);
      }

      // Update discovery status
      const { error: statusError } = await supabase
        .from('copilot_discoveries')
        .update({
          status: 'validated',
          updated_at: new Date().toISOString()
        })
        .eq('id', discoveryId);

      if (statusError) {
        throw new Error(`Erro ao atualizar status: ${statusError.message}`);
      }

      console.log('[Validation] Validation completed successfully');

      return validationResult;
    } catch (error) {
      console.error('[Validation] Error:', error);
      throw error;
    }
  }

  /**
   * Validate basic data (ticker, company, house)
   */
  validateBasicData(normalized) {
    const issues = [];
    const warnings = [];

    // Ticker validation
    if (!normalized.ticker || normalized.ticker.length === 0) {
      issues.push('Ticker não preenchido');
    } else if (normalized.ticker.length > 10) {
      warnings.push('Ticker muito longo');
    }

    // Company name validation
    if (!normalized.company_name || normalized.company_name.length === 0) {
      issues.push('Nome da empresa não preenchido');
    } else if (normalized.company_name.length < 3) {
      warnings.push('Nome da empresa muito curto');
    }

    // House validation
    if (!normalized.house || normalized.house.length === 0) {
      issues.push('Casa de análise não identificada');
    }

    // Asset class validation
    if (!normalized.asset_class) {
      warnings.push('Classe de ativo não preenchida');
    }

    // Sector validation
    if (!normalized.sector || normalized.sector === 'Diversos') {
      warnings.push('Setor não especificado ou genérico');
    }

    return { issues, warnings };
  }

  /**
   * Validate prices (current, entry, target, stop loss)
   */
  validatePrices(normalized) {
    const issues = [];
    const warnings = [];

    const current = normalized.current_price || 0;
    const entry = normalized.entry_price || 0;
    const target = normalized.price_target || 0;
    const stopLoss = normalized.stop_loss_level || 0;

    // Price validation
    if (current <= 0) {
      warnings.push('Preço atual não preenchido ou inválido');
    }

    if (entry <= 0) {
      warnings.push('Preço de entrada não preenchido');
    }

    if (target <= 0) {
      issues.push('Preço alvo não preenchido');
    }

    // Price consistency logic
    if (entry > 0 && target > 0) {
        if (normalized.recommendation === 'Compra' && entry >= target) {
             issues.push('Preço de entrada deve ser menor que preço alvo para Compra');
        } else if (normalized.recommendation === 'Venda' && entry <= target) {
             issues.push('Preço de entrada deve ser maior que preço alvo para Venda');
        }
    }

    if (stopLoss > 0 && entry > 0) {
        if (normalized.recommendation === 'Compra' && stopLoss >= entry) {
             issues.push('Stop loss deve ser menor que preço de entrada para Compra');
        } else if (normalized.recommendation === 'Venda' && stopLoss <= entry) {
             issues.push('Stop loss deve ser maior que preço de entrada para Venda');
        }
    }

    if (current > 0 && target > 0) {
        if (normalized.recommendation === 'Compra' && current > target * 1.5) {
             warnings.push('Preço atual muito acima do preço alvo');
        }
    }

    return { issues, warnings };
  }

  /**
   * Validate returns (expected return percentage)
   */
  validateReturns(normalized) {
    const issues = [];
    const warnings = [];

    const expectedReturn = normalized.expected_return || 0;

    // Return validation
    if (expectedReturn === 0) {
      warnings.push('Retorno esperado não calculado');
    }

    if (expectedReturn < -100) {
      issues.push('Retorno esperado inválido (menor que -100%)');
    }

    if (expectedReturn > 500) {
      warnings.push('Retorno esperado atipicamente alto (> 500%)');
    }

    if (expectedReturn < -50) {
      warnings.push('Retorno esperado muito negativo (< -50%)');
    }

    return { issues, warnings };
  }

  /**
   * Validate risk (risk percentage)
   */
  validateRisk(normalized) {
    const issues = [];
    const warnings = [];

    const risk = normalized.risk || 0;

    // Risk validation
    if (risk === 0) {
      warnings.push('Score de risco não calculado');
    }

    if (risk < 0 || risk > 100) {
      issues.push('Score de risco deve estar entre 0 e 100');
    }

    if (risk > 80) {
      warnings.push('Risco muito elevado identificado (> 80%)');
    }

    return { issues, warnings };
  }

  /**
   * Validate consensus data
   */
  validateConsensus(normalized) {
    const issues = [];
    const warnings = [];

    const buy = normalized.consensus_buy || 0;
    const sell = normalized.consensus_sell || 0;
    const neutral = normalized.consensus_neutral || 0;
    const total = buy + sell + neutral;

    // Consensus validation
    if (total === 0) {
      warnings.push('Dados de consenso de mercado não encontrados');
    }

    if (total > 0) {
      const buyPercentage = (buy / total) * 100;
      const sellPercentage = (sell / total) * 100;

      if (buyPercentage > 90) {
        warnings.push('Consenso extremamente otimista (>90% compra)');
      }

      if (sellPercentage > 70) {
        warnings.push('Consenso extremamente pessimista (>70% venda)');
      }
    }

    return { issues, warnings };
  }

  /**
   * Validate thesis (description and category)
   */
  validateThesis(normalized) {
    const issues = [];
    const warnings = [];

    // Thesis validation
    if (!normalized.thesis || normalized.thesis.length === 0) {
      issues.push('Tese de investimento não preenchida');
    } else if (normalized.thesis.length < 20) {
      warnings.push('Tese muito curta (poucos detalhes)');
    } else if (normalized.thesis.length > 5000) {
      warnings.push('Tese muito longa (> 5000 caracteres)');
    }

    // Thesis category validation
    if (!normalized.thesis_category) {
      warnings.push('Categoria da tese não identificada');
    }

    return { issues, warnings };
  }

  /**
   * Validate consistency between fields
   */
  validateConsistency(normalized) {
    const issues = [];
    const warnings = [];

    // Recommendation vs Expected Return
    if (normalized.recommendation === 'Compra' && normalized.expected_return < 0) {
      warnings.push('Inconsistência: Recomendação de COMPRA com retorno esperado NEGATIVO');
    }

    if (normalized.recommendation === 'Venda' && normalized.expected_return > 10) {
      warnings.push('Inconsistência: Recomendação de VENDA com retorno esperado POSITIVO');
    }

    // Conviction vs Risk
    if (normalized.conviction_level === 'Muito Alta' && normalized.risk > 70) {
      warnings.push('Atenção: Convicção MUITO ALTA em ativo de RISCO ELEVADO');
    }

    // Conviction vs Consensus
    if (normalized.conviction_level === 'Muito Alta') {
      const total = normalized.consensus_buy + normalized.consensus_sell + normalized.consensus_neutral;
      if (total > 0) {
        const buyPercentage = (normalized.consensus_buy / total) * 100;
        if (buyPercentage < 30) {
          warnings.push('Contrarian: Convicção alta diverge do consenso de mercado');
        }
      }
    }

    // Price targets consistency check against expected return
    if (normalized.entry_price > 0 && normalized.price_target > 0) {
      const calculatedReturn = ((normalized.price_target - normalized.entry_price) / normalized.entry_price) * 100;
      
      // Allow for some floating point drift or manual rounding diffs, but flag big discrepancies
      if (Math.abs(calculatedReturn - normalized.expected_return) > 10) {
        // Only warn if the difference is significant (>10 percentage points)
        // because sometimes expected_return comes from text extraction and might differ slightly from calc
        warnings.push(`Retorno calculado (${calculatedReturn.toFixed(1)}%) diverge do extraído (${normalized.expected_return}%)`);
      }
    }

    return { issues, warnings };
  }

  /**
   * Compile validation result
   */
  compileValidationResult(validations) {
    const allIssues = [];
    const allWarnings = [];

    // Collect all issues and warnings
    Object.values(validations).forEach(validation => {
      if (validation.issues) {
        allIssues.push(...validation.issues);
      }
      if (validation.warnings) {
        allWarnings.push(...validation.warnings);
      }
    });

    // Determine status
    let status = 'valid';
    let suggestions = [];

    if (allIssues.length > 0) {
      status = 'invalid';
      suggestions.push('Corrija os problemas impeditivos antes de publicar');
    } else if (allWarnings.length > 0) {
      status = 'warning';
      suggestions.push('Revise os avisos de consistência antes de publicar');
    } else {
      status = 'valid';
      suggestions.push('Dados validados com sucesso. Pronto para publicação.');
    }

    // Add specific suggestions based on issues/warnings found
    if (allIssues.some(i => i.toLowerCase().includes('preço'))) {
      suggestions.push('Verifique os preços (atual, entrada, alvo, stop loss) para garantir a lógica da operação.');
    }

    if (allIssues.some(i => i.toLowerCase().includes('tese'))) {
      suggestions.push('Enriqueça a tese de investimento com mais detalhes fundamentalistas ou técnicos.');
    }

    if (allWarnings.some(w => w.toLowerCase().includes('risco'))) {
      suggestions.push('Considere reavaliar o score de risco se a volatilidade do ativo for alta.');
    }

    if (allWarnings.some(w => w.toLowerCase().includes('consenso'))) {
      suggestions.push('Verifique se o consenso de mercado está atualizado.');
    }

    return {
      status,
      issues: allIssues,
      warnings: allWarnings,
      suggestions,
      validatedAt: new Date().toISOString(),
      issueCount: allIssues.length,
      warningCount: allWarnings.length
    };
  }

  /**
   * Get validation status color helper
   */
  getStatusColor(status) {
    switch (status) {
      case 'valid':
        return 'green';
      case 'warning':
        return 'yellow';
      case 'invalid':
        return 'red';
      default:
        return 'gray';
    }
  }

  /**
   * Get validation status label helper
   */
  getStatusLabel(status) {
    switch (status) {
      case 'valid':
        return '✅ Válido';
      case 'warning':
        return '⚠️ Avisos';
      case 'invalid':
        return '❌ Inválido';
      default:
        return '❓ Desconhecido';
    }
  }
}

export const validationService = new ValidationService();