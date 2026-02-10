import { removeMask } from './inputMasks';

export const validarCPF = (cpf) => {
  if (!cpf) return true; // Empty is valid (not mandatory)
  const strCPF = removeMask(cpf);
  if (strCPF.length !== 11) return false;
  if (/^(\d)\1+$/.test(strCPF)) return false; // Todos iguais

  let soma = 0;
  let resto;
  for (let i = 1; i <= 9; i++) soma += parseInt(strCPF.substring(i - 1, i)) * (11 - i);
  resto = (soma * 10) % 11;
  if ((resto === 10) || (resto === 11)) resto = 0;
  if (resto !== parseInt(strCPF.substring(9, 10))) return false;

  soma = 0;
  for (let i = 1; i <= 10; i++) soma += parseInt(strCPF.substring(i - 1, i)) * (12 - i);
  resto = (soma * 10) % 11;
  if ((resto === 10) || (resto === 11)) resto = 0;
  if (resto !== parseInt(strCPF.substring(10, 11))) return false;

  return true;
};

export const validarEmail = (email) => {
  if (!email) return true; // Empty is valid
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validarData = (data) => {
  if (!data) return true; // Empty is valid
  const d = new Date(data);
  return d instanceof Date && !isNaN(d);
};

// --- Check Conditions ---
export const checkCondition = (condition, contextData) => {
    if (!condition) return true;
    try {
        const keys = Object.keys(contextData);
        const values = Object.values(contextData);
        const func = new Function(...keys, `return ${condition};`);
        return func(...values);
    } catch (e) {
        return false;
    }
};

/**
 * Valida APENAS o formato dos dados preenchidos.
 * Não verifica obrigatoriedade (campos vazios são ignorados).
 */
export const validarApenasFormatoDados = (dados, camposConfig) => {
    const erros = {};
    let valido = true;

    const traverseFields = (fields, dataContext) => {
        fields.forEach(campo => {
            if (campo.condicional && !checkCondition(campo.condicional, dataContext)) {
                return;
            }

            // Groups handling
            if (campo.tipo === 'group') {
                const groupData = dataContext[campo.id] || dataContext;
                if (campo.campos) {
                    const subFields = Object.entries(campo.campos).map(([key, conf]) => ({...conf, id: key}));
                    traverseFields(subFields, groupData);
                }
                return;
            }
            
            // Dynamic List handling
            if (campo.tipo === 'dynamic_list') {
                 // No validation for empty lists
                 return;
            }

            const valor = dataContext ? dataContext[campo.id] : undefined;

            // Only validate format if value exists
            if (valor) {
                if (campo.mask === 'cpf' && !validarCPF(valor)) {
                    erros[campo.id] = "CPF inválido";
                    valido = false;
                }
                if (campo.tipo === 'email' && !validarEmail(valor)) {
                    erros[campo.id] = "Email inválido";
                    valido = false;
                }
                // Add more format checks here if needed (e.g. minLength for passwords)
            }
        });
    };
    
    // If camposConfig is array (root) or object (group)
    if (Array.isArray(camposConfig)) {
        traverseFields(camposConfig, dados);
    }
    
    return { valido, erros };
};

export const permitirAvancarComCamposVazios = () => {
    return true;
};