import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function AdminModuleCard({ 
  title, 
  description, 
  icon: Icon, 
  path, 
  actionLabel = "Acessar",
  variant = "default" 
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (path) navigate(path);
  };

  const bgClass = variant === "highlight" 
    ? "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200" 
    : "hover:bg-slate-50 transition-colors";

  return (
    <Card className={`h-full flex flex-col justify-between ${bgClass}`}>
      <CardHeader>
        <div className="mb-4 p-3 w-fit rounded-lg bg-blue-100 text-blue-600">
          <Icon className="w-6 h-6" />
        </div>
        <CardTitle className="text-xl text-slate-900">{title}</CardTitle>
        <CardDescription className="text-slate-500 mt-2">{description}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button 
          onClick={handleClick} 
          variant={variant === "highlight" ? "default" : "outline"} 
          className="w-full justify-between group"
        >
          {actionLabel}
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </CardFooter>
    </Card>
  );
}