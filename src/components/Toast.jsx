import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = {
    success: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: '✅' },
    error: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: '❌' },
    warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', icon: '⚠️' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: 'ℹ️' },
  };

  const currentConfig = config[type] || config.info;

  return (
    <div className="fixed top-6 right-6 z-[9999] animate-slide-in">
      <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border ${currentConfig.bg} ${currentConfig.border} ${currentConfig.text} min-w-[300px] backdrop-blur-md`}>
        <span className="text-2xl">{currentConfig.icon}</span>
        <p className="font-bold flex-1">{message}</p>
        <button onClick={onClose} className="ml-4 opacity-50 hover:opacity-100 transition-opacity font-bold text-lg">&times;</button>
      </div>
    </div>
  );
}