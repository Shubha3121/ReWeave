import React from 'react';

export default function StatCard({ title, value, unit = '', icon: Icon, color = 'forest', subtitle = null }) {
  const colorMap = {
    forest: 'bg-forest-50 text-forest-800 border-forest-100',
    sage: 'bg-sage-50 text-sage-800 border-sage-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    amber: 'bg-amber-50 text-amber-800 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-100',
  };

  const iconBgMap = {
    forest: 'bg-forest-800 text-white',
    sage: 'bg-sage-600 text-white',
    blue: 'bg-blue-600 text-white',
    amber: 'bg-amber-600 text-white',
    emerald: 'bg-emerald-600 text-white',
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-sage-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-sage-600">{title}</span>
        {Icon && (
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBgMap[color] || iconBgMap.forest}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl md:text-3xl font-extrabold text-charcoal">{value}</span>
        {unit && <span className="text-sm font-medium text-sage-700">{unit}</span>}
      </div>
      {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
    </div>
  );
}
