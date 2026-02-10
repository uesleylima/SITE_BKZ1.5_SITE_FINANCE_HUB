
import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Home, RotateCw } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    // Optional: reload page or other recovery
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleGoHome = () => {
     window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-[400px] p-6">
          <Card className="w-full max-w-md border-red-200 shadow-lg bg-red-50/50">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <CardTitle className="text-red-800 text-xl">Algo deu errado</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-sm text-slate-600">
                Ocorreu um erro inesperado ao carregar este componente. Nossa equipe foi notificada.
              </p>
              
              {import.meta.env.DEV && this.state.error && (
                <div className="text-left bg-slate-900 text-slate-50 p-3 rounded-md text-xs font-mono overflow-auto max-h-48">
                   {this.state.error.toString()}
                   <br/>
                   {this.state.errorInfo?.componentStack}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex gap-3 justify-center pt-2">
              <Button variant="outline" onClick={this.handleGoHome} className="border-red-200 text-red-700 hover:bg-red-50">
                <Home className="w-4 h-4 mr-2" /> Início
              </Button>
              <Button onClick={this.handleReset} className="bg-red-600 hover:bg-red-700 text-white">
                <RotateCw className="w-4 h-4 mr-2" /> Tentar Novamente
              </Button>
            </CardFooter>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
