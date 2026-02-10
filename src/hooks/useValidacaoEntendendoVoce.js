
import { useCallback } from 'react';

export function useValidacaoEntendendoVoce() {
  
  const validarCPF = (cpf) => {
    if (!cpf) return false;
    const strCPF = cpf.replace(/[^\d]/g, '');
    if (strCPF.length !== 11) return false;
    if (/^(\d)\1+$/.test(strCPF)) return false;

    let soma;
    let resto;
    soma = 0;
    for (let i = 1; i <= 9; i++) {
      soma = soma + parseInt(strCPF.substring(i-1, i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(strCPF.substring(9, 10))) return false;
    
    soma = 0;
    for (let i = 1; i <= 10; i++) {
      soma = soma + parseInt(strCPF.substring(i-1, i)) * (12 - i);
    }
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(strCPF.substring(10, 11))) return false;
    
    return true;
  };

  const validarEmail = (email) => {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validarData = (data) => {
    if (!data) return false;
    const dateObj = new Date(data);
    const now = new Date();
    return dateObj instanceof Date && !isNaN(dateObj) && dateObj <= now;
  };

  const validarTelefone = (telefone) => {
    if (!telefone) return false;
    const clean = telefone.replace(/[^\d]/g, '');
    return clean.length >= 10 && clean.length <= 11;
  };

  const validarFase1 = useCallback((data) => {
    const errors = [];
    if (!data.nome_completo || data.nome_completo.trim().length < 3) errors.push("Nome completo é obrigatório");
    if (!validarCPF(data.cpf)) errors.push("CPF inválido");
    if (!validarData(data.data_nascimento)) errors.push("Data de nascimento inválida");
    if (!validarEmail(data.email)) errors.push("Email inválido");
    if (!validarTelefone(data.telefone)) errors.push("Telefone inválido");
    if (!data.estado_civil) errors.push("Estado civil é obrigatório");

    if (data.estado_civil === 'Casado(a)' || data.estado_civil === 'União Estável') {
      if (!data.conjuge?.nome) errors.push("Nome do cônjuge é obrigatório");
    }

    return errors;
  }, []);

  const validarFase2 = useCallback((data) => {
    const errors = [];
    if (!data.profissao_principal) errors.push("Profissão principal é obrigatória");
    if (!data.tipo_contratacao) errors.push("Tipo de contratação é obrigatório");
    
    const renda = Number(data.renda_mensal_liquida);
    if (isNaN(renda) || renda <= 0) {
      errors.push("Renda mensal líquida deve ser maior que zero");
    }
    
    return errors;
  }, []);

  const validarFase3 = useCallback((data, documentos = []) => {
    const errors = [];
    
    if (data.dividas_atuais_total === undefined || data.dividas_atuais_total === null) {
        errors.push("Campo de dívidas é obrigatório (pode ser 0)");
    }
    if (data.patrimonio_estimado_total === undefined || data.patrimonio_estimado_total === null) {
        errors.push("Campo de patrimônio é obrigatório");
    }

    if (!data.objetivo_principal) {
        errors.push("Objetivo principal é obrigatório");
    }

    if (data.objetivo_principal === 'outro' && !data.objetivo_descricao) {
        errors.push("Descrição do objetivo é obrigatória");
    }

    const hasComprovanteRenda = documentos.some(d => d.tipo_documento === 'comprovante_renda');
    if (!hasComprovanteRenda) {
        errors.push("É necessário enviar pelo menos um comprovante de renda");
    }

    return errors;
  }, []);

  const validarFase4 = useCallback((data) => {
      const errors = [];
      if (!data.confirmacao_dados) {
          errors.push("É necessário confirmar a veracidade dos dados.");
      }
      // Implicitly, phase 4 requires all previous data to be mostly valid, 
      // but strict validation happens on transition. 
      return errors;
  }, []);

  const validarParaProximaJornada = useCallback((data) => {
      return data.status_final === 'confirmado' && !!data.data_confirmacao;
  }, []);

  const validarFase4Completa = useCallback((data, documentos = []) => {
    const errorsFase1 = validarFase1(data);
    const errorsFase2 = validarFase2(data);
    const errorsFase3 = validarFase3(data, documentos);
    const errorsFase4 = validarFase4(data);
    
    return [...errorsFase1, ...errorsFase2, ...errorsFase3, ...errorsFase4];
  }, [validarFase1, validarFase2, validarFase3, validarFase4]);

  return {
    validarCPF,
    validarEmail,
    validarData,
    validarTelefone,
    validarFase1,
    validarFase2,
    validarFase3,
    validarFase4,
    validarFase4Completa,
    validarParaProximaJornada
  };
}
