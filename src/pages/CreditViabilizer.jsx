
import React, { useState } from 'react';
import CreditHeader from '@/components/credit/CreditHeader';
import CreditStepper from '@/components/credit/CreditStepper';
import CreditContent from '@/components/credit/CreditContent';
import CreditSummary from '@/components/credit/CreditSummary';
import CreditFooter from '@/components/credit/CreditFooter';

export default function CreditViabilizer() {
  const [activeStep, setActiveStep] = useState(1);
  const [preferences, setPreferences] = useState({
    amount: '',
    deadline: '',
    term: 24,
    maxInstallment: '',
    objective: ''
  });
  const [selectedGuarantees, setSelectedGuarantees] = useState([]);

  const handleUpdatePreference = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const handleToggleGuarantee = (id) => {
    setSelectedGuarantees(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (activeStep < 6) setActiveStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (activeStep > 1) setActiveStep(prev => prev - 1);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 overflow-hidden font-sans selection:bg-blue-500/30">
      {/* 1. Header */}
      <CreditHeader />

      {/* Main Layout Area */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* 2. Left Stepper (Fixed width) */}
        <div className="w-64 border-r border-slate-800/50 hidden lg:block bg-slate-950/30">
          <CreditStepper activeStep={activeStep} onStepClick={setActiveStep} />
        </div>

        {/* 3. Center Content (Flexible) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative z-0">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-96 bg-blue-900/10 blur-[100px] pointer-events-none -z-10" />
          
          <CreditContent 
            activeStep={activeStep}
            preferences={preferences}
            updatePreferences={handleUpdatePreference}
            selectedGuarantees={selectedGuarantees}
            toggleGuarantee={handleToggleGuarantee}
            onNext={handleNext}
          />
        </div>

        {/* 4. Right Summary (Fixed width) */}
        <div className="w-80 border-l border-slate-800/50 hidden xl:block bg-slate-950/30">
          <CreditSummary 
            preferences={preferences} 
            selectedGuarantees={selectedGuarantees} 
          />
        </div>

      </div>

      {/* 5. Footer */}
      <CreditFooter 
        activeStep={activeStep} 
        totalSteps={6} 
        onPrev={handlePrev} 
        onNext={handleNext} 
      />
    </div>
  );
}
