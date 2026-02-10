import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  TextInput, 
  SelectInput, 
  CheckboxInput, 
  RadioGroupInput, 
  TextAreaInput,
  CheckboxGroupInput
} from '../FormFields';
import { checkCondition } from '@/utils/validations';
import { calcularIdade } from '@/utils/calculations';

// Recursive Field Renderer for Dynamic Items
const FieldRenderer = ({ fieldConfig, fieldId, data, onChange, errors }) => {
  
  if (fieldConfig.condicional && !checkCondition(fieldConfig.condicional, data)) {
    return null;
  }

  // Handle Groups
  if (fieldConfig.tipo === 'group') {
      return (
          <div className="col-span-1 md:col-span-2 space-y-4 border p-4 rounded-md bg-white/50">
              {fieldConfig.label && <h4 className="font-semibold text-sm text-slate-700 mb-2">{fieldConfig.label}</h4>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(fieldConfig.campos).map(([subKey, subConfig]) => (
                      <FieldRenderer
                          key={subKey}
                          fieldId={subKey}
                          data={data[fieldConfig.id] || data} 
                          onChange={(k, v) => {
                             if (fieldConfig.id) {
                                 const groupData = data[fieldConfig.id] || {};
                                 onChange(fieldConfig.id, { ...groupData, [k]: v });
                             } else {
                                 onChange(k, v);
                             }
                          }}
                          fieldConfig={{...subConfig, id: subKey}}
                          errors={errors}
                      />
                  ))}
              </div>
          </div>
      );
  }

  // Calculated Fields (Summary inside list)
  if (fieldConfig.tipo === 'summary') {
      let displayValue = "";
      if (fieldConfig.calculado) {
          try {
              // Extract function name and param
              if (fieldConfig.calculado.includes('calcularIdade')) {
                  const param = fieldConfig.calculado.match(/\((.*?)\)/)[1];
                  displayValue = calcularIdade(data[param]) + " anos";
              }
          } catch (e) { displayValue = "Erro"; }
      } else {
          displayValue = data[fieldId];
      }

      return (
        <div className="col-span-1">
             <Label className="font-medium text-slate-700">{fieldConfig.label}</Label>
             <div className="p-2 bg-slate-100 rounded text-slate-700 font-medium border border-slate-200 mt-2">
                 {displayValue || '-'}
             </div>
        </div>
      );
  }

  const Component = {
    'text': TextInput,
    'number': TextInput,
    'date': TextInput,
    'email': TextInput,
    'select': SelectInput,
    'checkbox': CheckboxInput,
    'checkbox-group': CheckboxGroupInput,
    'radio': RadioGroupInput,
    'textarea': TextAreaInput
  }[fieldConfig.tipo] || TextInput;

  const isFull = fieldConfig.largura === 'full' || fieldConfig.tipo === 'textarea' || fieldConfig.tipo === 'checkbox-group';

  return (
    <div className={cn(isFull ? "col-span-1 md:col-span-2" : "col-span-1")}>
      <Component
        label={fieldConfig.label}
        value={data[fieldId]}
        onChange={(val) => onChange(fieldId, val)}
        error={errors?.[fieldId]}
        placeholder={fieldConfig.placeholder}
        options={fieldConfig.opcoes || fieldConfig.options}
        type={fieldConfig.tipo === 'date' ? 'date' : fieldConfig.tipo === 'number' ? 'text' : 'text'}
        mask={fieldConfig.mask} // Pass mask prop (cpf, currency)
        prefix={fieldConfig.prefix}
        description={fieldConfig.descricao}
      />
    </div>
  );
};

export const DynamicListField = ({ 
  label, 
  value = [], 
  onChange, 
  itemConfig, 
  minItems = 0, 
  maxItems = 20,
  itemLabel = "Item",
  error 
}) => {
  
  const handleAddItem = () => {
    if (value.length < maxItems) {
      onChange([...value, {}]);
    }
  };

  const handleRemoveItem = (index) => {
    // Allows removal even if below minItems if we want to be permissive, 
    // but typically UI should respect minItems. 
    // Given the "No Mandatory" rule, we allow removing all.
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  const handleItemChange = (index, fieldKey, val) => {
    const newValue = [...value];
    newValue[index] = { ...newValue[index], [fieldKey]: val };
    onChange(newValue);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-2">
         <Label className={cn(error && "text-red-500", "text-base font-semibold text-slate-800")}>{label}</Label>
         <Button 
            type="button" 
            variant="outline" 
            size="sm" 
            onClick={handleAddItem}
            disabled={value.length >= maxItems}
            className="border-dashed border-blue-300 text-blue-600 hover:bg-blue-50"
         >
           <Plus className="w-4 h-4 mr-2" /> Adicionar {itemLabel}
         </Button>
      </div>

      <div className="space-y-4">
        {value.map((item, index) => (
          <Card key={index} className="bg-slate-50/50 border-slate-200 shadow-sm">
            <CardContent className="p-4 relative">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 text-red-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 z-10"
                onClick={() => handleRemoveItem(index)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>

              <div className="mb-4">
                 <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-1 rounded">
                    {itemLabel} {index + 1}
                 </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {Object.entries(itemConfig).map(([key, config]) => (
                    <FieldRenderer
                       key={key}
                       fieldId={key}
                       fieldConfig={{...config, id: key}} // Ensure ID is passed
                       data={item}
                       onChange={(k, v) => handleItemChange(index, k, v)}
                    />
                 ))}
              </div>
            </CardContent>
          </Card>
        ))}
        
        {value.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 bg-slate-50">
             <p className="text-sm">Nenhum {itemLabel.toLowerCase()} adicionado.</p>
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
    </div>
  );
};