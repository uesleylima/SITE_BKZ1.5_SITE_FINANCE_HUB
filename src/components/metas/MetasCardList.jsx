import React from 'react';
import MetaCard from './MetaCard';

const MetasCardList = ({ metas, onEdit, onAddValue, onComplete, onDelete }) => {
  // Group by category
  const grouped = {
    'Curto Prazo': metas.filter(m => m.categoria === 'Curto Prazo'),
    'Médio Prazo': metas.filter(m => m.categoria === 'Médio Prazo'),
    'Longo Prazo': metas.filter(m => m.categoria === 'Longo Prazo'),
  };

  const categories = [
    { id: 'Curto Prazo', color: 'text-blue-600', label: 'Curto Prazo (até 12 meses)' },
    { id: 'Médio Prazo', color: 'text-purple-600', label: 'Médio Prazo (1 a 5 anos)' },
    { id: 'Longo Prazo', color: 'text-orange-600', label: 'Longo Prazo (+5 anos)' },
  ];

  return (
    <div className="space-y-10">
      {categories.map((cat) => {
        const items = grouped[cat.id] || [];
        if (items.length === 0) return null;

        return (
          <div key={cat.id} className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
            <h3 className={`text-lg font-bold flex items-center gap-2 ${cat.color}`}>
               <span className="w-2 h-2 rounded-full bg-current" /> {cat.label}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map(meta => (
                <MetaCard 
                  key={meta.id} 
                  meta={meta} 
                  onEdit={onEdit} 
                  onAddValue={onAddValue} 
                  onComplete={onComplete}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MetasCardList;