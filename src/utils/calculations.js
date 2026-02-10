import { parseCurrency } from './inputMasks';

export const calcularIdade = (dataNascimento) => {
  if (!dataNascimento) return 0;
  const hoje = new Date();
  const nascimento = new Date(dataNascimento);
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const m = hoje.getMonth() - nascimento.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }
  return idade;
};

export const calcularRendaTotal = (rendaMensal, outrasFontes = []) => {
  let total = parseCurrency(rendaMensal);
  outrasFontes.forEach(fonte => {
    total += parseCurrency(fonte.valor_mensal);
  });
  return total;
};

export const calcularRendaAnual = (
  rendaMensalTotal, 
  temDecimoTerceiro, 
  valorDecimoTerceiro, 
  temBonus, 
  valorBonusMensal, 
  temPLR, 
  valorPLRAnual
) => {
  let anual = rendaMensalTotal * 12;
  
  if (temDecimoTerceiro === 'Sim') {
    anual += parseCurrency(valorDecimoTerceiro);
  }
  
  if (temBonus === 'Sim') {
    anual += parseCurrency(valorBonusMensal) * 12;
  }
  
  if (temPLR === 'Sim') {
    anual += parseCurrency(valorPLRAnual);
  }
  
  return anual;
};

export const calcularEstabilidade = (fontes = []) => {
  // Lógica simplificada de estabilidade
  const temCLT = fontes.some(f => f.tipo === 'CLT' || f.tipo === 'Servidor Público');
  const temEmpresario = fontes.some(f => f.tipo === 'Empresário' || f.tipo === 'Socio');
  
  if (temCLT) return "Alta";
  if (temEmpresario) return "Média";
  return "Variável";
};