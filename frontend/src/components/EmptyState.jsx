import React from 'react';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({ icon: Icon = PackageOpen, title = 'No items found', message = 'There are currently no records matching this query.', action = null }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-white rounded-2xl border border-dashed border-sage-300">
      <div className="w-14 h-14 rounded-2xl bg-sage-50 text-sage-600 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-charcoal">{title}</h3>
      <p className="mt-1 text-sm text-sage-700 max-w-md">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
