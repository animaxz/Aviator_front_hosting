import React from 'react';
import { Upload, Download, Trash2, Plus, RefreshCw } from 'lucide-react';

interface ActionButtonsProps {
  onFileUpload: (file: File) => void;
  onAddRound: () => void;
  onExport: () => void;
  onClear: () => void;
  onRefresh: () => void;
  hasData: boolean;
  isLoading?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onFileUpload,
  onAddRound,
  onExport,
  onClear,
  onRefresh,
  hasData,
  isLoading = false,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileUpload(file);
    e.target.value = ''; // ✅ Reset so same file can be re-uploaded
  };

  const baseBtn =
    'flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 font-bold rounded-lg text-white transition-all transform hover:scale-105 text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed shadow-md';

  return (
    <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-6">
      {/* Upload CSV */}
      <label
        className={`${baseBtn} bg-gradient-to-r from-blue-500 to-cyan-500 cursor-pointer`}
        style={{ boxShadow: '0 0 20px rgba(6, 182, 212, 0.4)' }}
      >
        <Upload size={18} />
        <span className="hidden sm:inline">Upload CSV</span>
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {/* Load Live Data */}
      <button
        onClick={onRefresh}
        disabled={isLoading}
        className={`${baseBtn} bg-gradient-to-r from-purple-500 to-indigo-500`}
        style={{
          boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)',
          opacity: isLoading ? 0.8 : 1,
        }}
      >
        <RefreshCw
          size={18}
          className={isLoading ? 'animate-spin text-white' : ''}
        />
        <span className="hidden sm:inline">
          {isLoading ? 'Loading...' : 'Load Live Data'}
        </span>
      </button>

      {/* Add Round */}
      <button
        onClick={onAddRound}
        className={`${baseBtn} bg-gradient-to-r from-green-500 to-emerald-500`}
        style={{ boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)' }}
      >
        <Plus size={18} />
        <span className="hidden sm:inline">Add Round</span>
      </button>

      {/* Export */}
      <button
        onClick={onExport}
        disabled={!hasData}
        className={`${baseBtn} bg-gradient-to-r from-amber-500 to-orange-500`}
        style={{
          boxShadow: hasData ? '0 0 20px rgba(251, 146, 60, 0.4)' : 'none',
        }}
      >
        <Download size={18} />
        <span className="hidden sm:inline">Export</span>
      </button>

      {/* Clear */}
      <button
        onClick={onClear}
        className={`${baseBtn} bg-gradient-to-r from-red-500 to-pink-500`}
        style={{
          boxShadow: '0 0 20px rgba(236, 72, 153, 0.4)',
        }}
      >
        <Trash2 size={18} />
        <span className="hidden sm:inline">Clear</span>
      </button>
    </div>
  );
};
