import React from 'react';

const StatsCard = ({ title, value, icon: Icon, color = 'teal', subtitle }) => {
  const colorMap = {
    teal: 'bg-teal-50 text-[#0d9488] border-teal-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    navy: 'bg-slate-100 text-[#1e3a5f] border-slate-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  const badgeClass = colorMap[color] || colorMap.teal;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{value ?? 0}</h3>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-3.5 rounded-2xl border ${badgeClass}`}>
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default StatsCard;
