import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import PipedriveApiKeyStep from './Steps/PipedriveApiKeyStep';
import PipedriveWebhookStep from './Steps/PipedriveWebhookStep';
import PipedriveTestConnectionStep from './Steps/PipedriveTestConnectionStep';
import PipedriveFieldMappingStep from './Steps/PipedriveFieldMappingStep';
import PipedriveStartSyncStep from './Steps/PipedriveStartSyncStep';
import PipedriveSetupSummary from './Steps/PipedriveSetupSummary';

export default function PipedriveSetup({ open, onOpenChange, onComplete }) {
  const [step, setStep] = useState(1);

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);
  const finish = () => {
      onOpenChange(false);
      if (onComplete) onComplete();
      setStep(1); // Reset for next time
  };

  const renderStep = () => {
      switch(step) {
          case 1: return <PipedriveApiKeyStep onNext={next} />;
          case 2: return <PipedriveWebhookStep onNext={next} onBack={back} />;
          case 3: return <PipedriveTestConnectionStep onNext={next} onBack={back} />;
          case 4: return <PipedriveFieldMappingStep onNext={next} onBack={back} />;
          case 5: return <PipedriveStartSyncStep onNext={next} onBack={back} />;
          case 6: return <PipedriveSetupSummary onFinish={finish} />;
          default: return null;
      }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <div className="flex items-center justify-between pr-8">
                    <DialogTitle>Setup Pipedrive</DialogTitle>
                    {step < 6 && (
                        <Badge variant="outline">
                            Passo {step} de 5
                        </Badge>
                    )}
                </div>
            </DialogHeader>
            <div className="py-4">
                {renderStep()}
            </div>
        </DialogContent>
    </Dialog>
  );
}