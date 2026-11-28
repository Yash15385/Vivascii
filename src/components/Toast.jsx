import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-zinc-900/90 border border-zinc-700/80 rounded-full shadow-2xl backdrop-blur-md text-xs text-zinc-200 animate-in fade-in slide-in-from-top-3 duration-200">
      {icons[type] || icons.info}
      <span className="font-medium tracking-wide">{message}</span>
    </div>
  );
}
