
import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ text = "Carregando...", fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 text-primary">
      <Loader2 className="w-10 h-10 animate-spin" />
      <p className="text-sm font-medium text-muted-foreground animate-pulse">
        {text}
      </p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        {content}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center w-full h-full min-h-[200px] p-8">
      {content}
    </div>
  );
}
