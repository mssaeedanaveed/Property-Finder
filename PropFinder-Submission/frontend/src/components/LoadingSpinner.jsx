import React from 'react';

const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-[#0d9488] rounded-full animate-spin"></div>
      <p className="text-slate-500 text-sm font-medium">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
