import { useState } from 'react';
import { X, Plus, Trash2, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const DEFAULT_METHODS = [
  { key: 'cash', label: 'Cash', color: 'bg-green-50 text-green-700 border-green-200' },
  { key: 'bank_transfer', label: 'Bank Transfer', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { key: 'credit_card', label: 'Credit Card', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { key: 'check', label: 'Check', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { key: 'online', label: 'Online', color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
];

export default function PaymentSettingsDialog({ open, onOpenChange, customMethods, onSaveMethods }) {
  const [methods, setMethods] = useState(() => {
    if (customMethods && customMethods.length > 0) return customMethods;
    return [...DEFAULT_METHODS];
  });

  if (!open) return null;

  const addMethod = () => {
    setMethods([...methods, { key: `custom_${Date.now()}`, label: '', color: 'bg-gray-50 text-gray-700 border-gray-200' }]);
  };

  const removeMethod = (idx) => {
    if (methods.length <= 1) return;
    setMethods(methods.filter((_, i) => i !== idx));
  };

  const updateMethod = (idx, field, value) => {
    const updated = [...methods];
    updated[idx] = { ...updated[idx], [field]: value };
    setMethods(updated);
  };

  const handleSave = () => {
    const valid = methods.filter(m => m.label.trim());
    onSaveMethods(valid);
    onOpenChange(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[520px] mx-4">
        <div className="bg-[#fff5f5] px-6 py-4 flex items-center justify-between rounded-t-2xl border-b border-[#fce4e4]">
          <div className="flex items-center gap-2.5">
            <Settings size={18} className="text-primary" />
            <h2 className="text-[18px] font-bold text-foreground">Manage Payment Methods</h2>
          </div>
          <button onClick={() => onOpenChange(false)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-3 max-h-[50vh] overflow-y-auto">
          {methods.map((method, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="flex-1 grid grid-cols-3 gap-3">
                <Input 
                  placeholder="Key" value={method.key} onChange={e => updateMethod(idx, 'key', e.target.value)}
                  className="h-9 text-[13px]" disabled={DEFAULT_METHODS.some(d => d.key === method.key)}
                />
                <Input 
                  placeholder="Label" value={method.label} onChange={e => updateMethod(idx, 'label', e.target.value)}
                  className="h-9 text-[13px] col-span-2"
                />
              </div>
              {!DEFAULT_METHODS.some(d => d.key === method.key) && (
                <button onClick={() => removeMethod(idx)} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors shrink-0">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-between rounded-b-2xl">
          <Button variant="outline" size="sm" onClick={addMethod} className="gap-1.5 text-[13px] rounded-lg">
            <Plus size={14} /> Add Method
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="text-muted-foreground rounded-lg">Cancel</Button>
            <Button onClick={handleSave} className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg px-5 font-semibold">
              Save Methods
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}