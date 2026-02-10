
import React from 'react';
import CreditStep1 from './steps/CreditStep1';
import CreditStep2 from './steps/CreditStep2';
import CreditStep3 from './steps/CreditStep3';
import CreditStep4 from './steps/CreditStep4';
import CreditStep5 from './steps/CreditStep5';
import CreditStep6 from './steps/CreditStep6';

export default function CreditContent({ 
  activeStep, 
  preferences, 
  updatePreferences, 
  selectedGuarantees, 
  toggleGuarantee,
  onNext 
}) {
  const renderStep = () => {
    switch(activeStep) {
      case 1:
        return (
          <CreditStep1 
            preferences={preferences} 
            onUpdate={updatePreferences} 
            onNext={onNext}
          />
        );
      case 2:
        return <CreditStep2 />;
      case 3:
        return (
          <CreditStep3 
            selectedGuarantees={selectedGuarantees} 
            onToggleGuarantee={toggleGuarantee} 
          />
        );
      case 4:
        return <CreditStep4 />;
      case 5:
        return <CreditStep5 />;
      case 6:
        return <CreditStep6 />;
      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col justify-center max-w-5xl mx-auto px-4 w-full py-8">
       {renderStep()}
    </div>
  );
}
