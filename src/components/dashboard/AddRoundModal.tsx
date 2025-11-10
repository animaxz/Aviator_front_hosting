import { useState } from 'react';
import { X } from 'lucide-react';
import { ManualInput } from '../../types/aviator';

interface AddRoundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (input: ManualInput) => void;
}

export const AddRoundModal = ({ isOpen, onClose, onAdd }: AddRoundModalProps) => {
  const [input, setInput] = useState<ManualInput>({ round: '', multiplier: '', time: '' });

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!input.round || !input.multiplier) {
      alert('Please fill in all fields');
      return;
    }
    onAdd(input);
    setInput({ round: '', multiplier: '', time: '' });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div 
        className="bg-gray-900 rounded-2xl border-2 border-cyan-500 p-6 md:p-8 w-full max-w-md" 
        style={{
          boxShadow: '0 0 40px rgba(6, 182, 212, 0.4)'
        }}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Add Round</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Round Number"
            value={input.round}
            onChange={(e) => setInput({...input, round: e.target.value})}
            className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border-2 border-gray-700 focus:border-cyan-500 outline-none transition-colors"
          />

          <input
            type="number"
            placeholder="Multiplier (e.g., 5.5)"
            step="0.01"
            value={input.multiplier}
            onChange={(e) => setInput({...input, multiplier: e.target.value})}
            className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border-2 border-gray-700 focus:border-cyan-500 outline-none transition-colors"
          />

          <input
            type="datetime-local"
            value={input.time}
            onChange={(e) => setInput({...input, time: e.target.value})}
            className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border-2 border-gray-700 focus:border-cyan-500 outline-none transition-colors"
          />

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleAdd}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 rounded-lg transition-all hover:scale-105"
              style={{
                boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
              }}
            >
              Add
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-700 text-white font-bold py-3 rounded-lg hover:bg-gray-600 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
