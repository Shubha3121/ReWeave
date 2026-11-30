import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

export default function Timeline({ currentStatus }) {
  const steps = [
    { key: 'Available', label: '1. Available (Registered)' },
    { key: 'Booked', label: '2. Booked (Scheduled)' },
    { key: 'Recovered', label: '3. Recovered (Picked Up)' },
  ];

  const getStepIndex = (status) => {
    switch (status) {
      case 'Available':
      case 'Registered':
        return 0;
      case 'Booked':
      case 'Collection Pending':
        return 1;
      case 'Recovered':
      case 'Collected':
      case 'Disposed':
        return 2;
      default:
        return 0;
    }
  };

  const activeIdx = getStepIndex(currentStatus);
  const isFullyRecovered = activeIdx === 2;

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative max-w-xl mx-auto">
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-sage-200 -translate-y-1/2 z-0" />
        <div
          className="absolute top-1/2 left-0 h-1 bg-forest-700 -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${(activeIdx / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const isDone = idx < activeIdx || (idx === 2 && isFullyRecovered);
          const isCurrent = idx === activeIdx && !isFullyRecovered;

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                  isDone
                    ? 'bg-forest-800 text-white'
                    : isCurrent
                    ? 'bg-forest-600 text-white ring-4 ring-forest-100 animate-pulse'
                    : 'bg-white border-2 border-sage-300 text-sage-600'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
              </div>
              <span
                className={`mt-2 text-xs font-semibold text-center ${
                  isDone ? 'text-forest-800 font-bold' : isCurrent ? 'text-forest-900 font-bold' : 'text-sage-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="text-center mt-4 text-xs font-medium text-sage-700">
        Current Milestone: <span className="text-forest-900 font-bold uppercase">{isFullyRecovered ? 'Collected & Recovered' : currentStatus}</span>
      </div>
    </div>
  );
}
