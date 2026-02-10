
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// --- SPECIFIC ENGINES ---

const EngineBuyVsRent = ({ inputData, onChange }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label>Valor do Imóvel (R$)</Label>
      <Input type="number" placeholder="Ex: 500000" value={inputData.property_value || ''} onChange={(e) => onChange('property_value', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Valor do Aluguel Mensal (R$)</Label>
      <Input type="number" placeholder="Ex: 2500" value={inputData.rent_value || ''} onChange={(e) => onChange('rent_value', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Valorização Imóvel Esperada (% a.a.)</Label>
      <Input type="number" placeholder="Ex: 5" value={inputData.property_appreciation || ''} onChange={(e) => onChange('property_appreciation', Number(e.target.value))} />
    </div>
    <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Condomínio (R$)</Label>
          <Input type="number" value={inputData.condo_fee || ''} onChange={(e) => onChange('condo_fee', Number(e.target.value))} />
        </div>
        <div className="space-y-2">
          <Label>IPTU Mensal (R$)</Label>
          <Input type="number" value={inputData.tax_fee || ''} onChange={(e) => onChange('tax_fee', Number(e.target.value))} />
        </div>
    </div>
  </div>
);

const EngineHomeFinancing = ({ inputData, onChange }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label>Valor do Imóvel (R$)</Label>
      <Input type="number" value={inputData.property_value || ''} onChange={(e) => onChange('property_value', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Entrada Disponível (R$)</Label>
      <Input type="number" value={inputData.down_payment || ''} onChange={(e) => onChange('down_payment', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Prazo (anos)</Label>
      <Input type="number" value={inputData.years || 30} onChange={(e) => onChange('years', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Taxa de Juros (% a.a.)</Label>
      <Input type="number" value={inputData.interest_rate || 9.5} onChange={(e) => onChange('interest_rate', Number(e.target.value))} />
    </div>
  </div>
);

const EngineBuyVsAppCar = ({ inputData, onChange }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label>Valor do Carro Desejado (R$)</Label>
      <Input type="number" value={inputData.car_value || ''} onChange={(e) => onChange('car_value', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Km rodados por mês (média)</Label>
      <Input type="number" value={inputData.km_month || ''} onChange={(e) => onChange('km_month', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Gasto mensal estimado com Apps (Uber/99) (R$)</Label>
      <Input type="number" value={inputData.app_cost || ''} onChange={(e) => onChange('app_cost', Number(e.target.value))} />
    </div>
  </div>
);

const EngineEmergencyFund = ({ inputData, onChange }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label>Custo de Vida Mensal (R$)</Label>
      <Input type="number" value={inputData.monthly_cost || ''} onChange={(e) => onChange('monthly_cost', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Estabilidade Profissional</Label>
      <Select value={inputData.stability} onValueChange={(v) => onChange('stability', v)}>
        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
        <SelectContent>
           <SelectItem value="low">Baixa (Autônomo/Variável)</SelectItem>
           <SelectItem value="medium">Média (CLT)</SelectItem>
           <SelectItem value="high">Alta (Funcionário Público)</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div className="flex items-center space-x-2 pt-2">
      <Switch id="dependents" checked={inputData.has_dependents || false} onCheckedChange={(v) => onChange('has_dependents', v)} />
      <Label htmlFor="dependents">Possui dependentes?</Label>
    </div>
  </div>
);

const EngineRetirement = ({ inputData, onChange }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Idade Atual</Label>
        <Input type="number" value={inputData.current_age || ''} onChange={(e) => onChange('current_age', Number(e.target.value))} />
      </div>
      <div className="space-y-2">
        <Label>Idade Aposentadoria</Label>
        <Input type="number" value={inputData.retire_age || 65} onChange={(e) => onChange('retire_age', Number(e.target.value))} />
      </div>
    </div>
    <div className="space-y-2">
      <Label>Renda Mensal Desejada na Aposentadoria (Valor de Hoje)</Label>
      <Input type="number" value={inputData.desired_income || ''} onChange={(e) => onChange('desired_income', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Patrimônio Atual Acumulado</Label>
      <Input type="number" value={inputData.current_savings || 0} onChange={(e) => onChange('current_savings', Number(e.target.value))} />
    </div>
  </div>
);

const EngineDebtSnowball = ({ inputData, onChange }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label>Valor Total das Dívidas</Label>
      <Input type="number" value={inputData.total_debt || ''} onChange={(e) => onChange('total_debt', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Valor disponível para pagamento mensal</Label>
      <Input type="number" value={inputData.monthly_payment || ''} onChange={(e) => onChange('monthly_payment', Number(e.target.value))} />
    </div>
    <div className="space-y-2">
      <Label>Taxa média de juros das dívidas (% a.m.)</Label>
      <Input type="number" value={inputData.interest_rate || 5} onChange={(e) => onChange('interest_rate', Number(e.target.value))} />
    </div>
  </div>
);

// Generic Fallback
const EngineGeneric = ({ inputData, onChange, fields = [] }) => (
  <div className="space-y-4">
    {fields.map(field => (
       <div key={field.key} className="space-y-2">
         <Label>{field.label}</Label>
         <Input 
           type={field.type || "text"} 
           value={inputData[field.key] || ''} 
           onChange={(e) => onChange(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)} 
         />
       </div>
    ))}
  </div>
);

export const SimulatorEngineFactory = ({ engineKey, inputData, setInputData }) => {
  const handleChange = (key, value) => {
    setInputData(prev => ({ ...prev, [key]: value }));
  };

  switch (engineKey) {
    case 'home-financing':
      return <EngineHomeFinancing inputData={inputData} onChange={handleChange} />;
    case 'buy-vs-rent-house':
      return <EngineBuyVsRent inputData={inputData} onChange={handleChange} />;
    case 'buy-vs-app-car':
      return <EngineBuyVsAppCar inputData={inputData} onChange={handleChange} />;
    case 'emergency-fund':
      return <EngineEmergencyFund inputData={inputData} onChange={handleChange} />;
    case 'retirement-independence':
      return <EngineRetirement inputData={inputData} onChange={handleChange} />;
    case 'debt-snowball':
      return <EngineDebtSnowball inputData={inputData} onChange={handleChange} />;
    default:
      // Return generic form
      return (
        <EngineGeneric 
          inputData={inputData} 
          onChange={handleChange}
          fields={[
            { key: 'amount', label: 'Valor Principal (R$)', type: 'number' },
            { key: 'duration', label: 'Prazo (meses)', type: 'number' },
            { key: 'rate', label: 'Taxa (% a.a.)', type: 'number' }
          ]} 
        />
      );
  }
};

export const calculateSimulation = (engineKey, input) => {
  const results = { verdict: 'Análise Concluída', details: 'Resultado calculado com sucesso.', numericValue: null };
  
  // --- LOGIC IMPLEMENTATIONS ---
  
  if (engineKey === 'buy-vs-rent-house') {
     const rentAnnual = (input.rent_value || 0) * 12;
     const buyCost = (input.property_value || 0);
     const investmentReturn = 0.10; // 10% a.a. conservative nominal
     
     const breakEvenYears = rentAnnual > 0 ? buyCost / rentAnnual : 0; 

     if (breakEvenYears > 20) {
        results.verdict = 'Alugar é financeiramente melhor';
        results.details = `O valor do imóvel equivale a ${breakEvenYears.toFixed(1)} anos de aluguel. Se você investir a diferença, terá mais patrimônio no longo prazo. O "Aluguel" anual representa apenas ${((rentAnnual/buyCost)*100).toFixed(2)}% do valor do imóvel.`;
     } else {
        results.verdict = 'Comprar pode valer a pena';
        results.details = `O custo do aluguel é alto (representa ${((rentAnnual/buyCost)*100).toFixed(2)}% do valor do imóvel ao ano). Considere a compra.`;
     }
  } 
  else if (engineKey === 'home-financing') {
     const p = input.property_value || 0;
     const d = input.down_payment || 0;
     const loan = p - d;
     const i = (input.interest_rate || 9.5) / 100;
     const n = (input.years || 30);
     
     // Simple total cost approximation (Price style is complex, approximating total payment)
     const totalPayment = loan * (1 + (i * n * 0.6)); // Very rough approximation of SAC amortization
     
     results.verdict = `Custo Total: R$ ${totalPayment.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
     results.details = `Para financiar R$ ${loan.toLocaleString()}, você pagará aproximadamente R$ ${totalPayment.toLocaleString()} ao final de ${n} anos. São R$ ${(totalPayment - loan).toLocaleString()} só de juros.`;
  }
  else if (engineKey === 'buy-vs-app-car') {
     const carValue = input.car_value || 0;
     const monthlyApp = input.app_cost || 0;
     
     // Estimate car ownership monthly cost
     const totalCarMonthly = (carValue * 0.025) + ((input.km_month || 0) * 0.6); // 2.5% fixed costs + 0.60/km variable
     
     if (totalCarMonthly > monthlyApp) {
        results.verdict = 'Vá de App (Uber/99)';
        results.details = `Ter este carro custaria aprox. R$ ${totalCarMonthly.toFixed(0)}/mês. Você gasta R$ ${monthlyApp}/mês com apps, economizando R$ ${(totalCarMonthly - monthlyApp).toFixed(0)} mensalmente.`;
     } else {
        results.verdict = 'Ter Carro Próprio Compensa';
        results.details = `Seus gastos com App são altos. O custo estimado do carro seria R$ ${totalCarMonthly.toFixed(0)}/mês.`;
     }
  }
  else if (engineKey === 'emergency-fund') {
     let months = 6;
     if (input.stability === 'low') months = 12;
     if (input.stability === 'high') months = 3;
     if (input.has_dependents) months += 3;
     
     const total = (input.monthly_cost || 0) * months;
     results.verdict = `Meta: R$ ${total.toLocaleString('pt-BR')}`;
     results.details = `Recomendamos ${months} meses de custo de vida guardados em liquidez diária.`;
     results.numericValue = `R$ ${total.toLocaleString('pt-BR')}`;
  }
  else if (engineKey === 'retirement-independence') {
     const yearsToRetire = (input.retire_age - input.current_age);
     // FV required = Desired Income / Safe Withdrawal Rate (0.0033 monthly approx 4% yearly rule adjusted)
     const requiredCapital = (input.desired_income || 0) / 0.0033; // ~4% rule
     
     results.verdict = `Necessário: R$ ${requiredCapital.toLocaleString('pt-BR', { notation: 'compact' })}`;
     results.details = `Para ter uma renda vitalícia de R$ ${input.desired_income}, você precisa acumular aprox. R$ ${requiredCapital.toLocaleString()}. Você tem ${yearsToRetire} anos para chegar lá.`;
  }
  else if (engineKey === 'debt-snowball') {
     const months = (input.total_debt || 0) / (input.monthly_payment || 1);
     results.verdict = `Livre em ~${Math.ceil(months)} meses`;
     results.details = `Se você mantiver o foco e pagar R$ ${input.monthly_payment} todo mês, eliminará sua dívida em cerca de ${Math.ceil(months)} meses (sem contar juros compostos complexos).`;
  }
  
  return results;
};
