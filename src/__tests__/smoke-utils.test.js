
import { describe, it, expect } from 'vitest';
import { formatCurrency } from '../utils/format';
import { validarEmail } from '../utils/validations';

/**
 * Smoke Tests
 * Testes básicos de sanidade para garantir que utilitários críticos
 * estão exportados corretamente e funcionando com o básico.
 */

describe('Smoke Tests: Utilitários Críticos', () => {

  describe('formatCurrency', () => {
    it('deve existir e ser uma função', () => {
      expect(typeof formatCurrency).toBe('function');
    });

    it('deve formatar números para BRL corretamente (contendo R$)', () => {
      const resultado = formatCurrency(100);
      expect(resultado).toContain('R$');
      expect(resultado).toContain('100,00');
    });

    it('deve lidar com valor zero', () => {
      const resultado = formatCurrency(0);
      expect(resultado).toBe('R$ 0,00'); // Formato pt-BR padrão com espaço não inseparável
    });

    it('deve lidar com input null/undefined retornando zero formatado', () => {
      expect(formatCurrency(null)).toBe('R$ 0,00');
      expect(formatCurrency(undefined)).toBe('R$ 0,00');
    });
  });

  describe('validarEmail', () => {
    it('deve validar email correto', () => {
      expect(validarEmail('teste@exemplo.com')).toBe(true);
    });

    it('deve invalidar email sem @', () => {
      expect(validarEmail('testeexemplo.com')).toBe(false);
    });
  });

  describe('Cálculos Básicos', () => {
    it('deve calcular porcentagem corretamente', () => {
      const total = 200;
      const parte = 50;
      const percentual = (parte / total) * 100;
      expect(percentual).toBe(25);
    });
  });

});
