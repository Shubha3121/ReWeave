import React from 'react';
import {
  Compass,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ClipboardCheck,
  Package,
  Layers,
  HeartHandshake
} from 'lucide-react';

export default function HowItWorksPage({ setActivePage }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold border border-forest-200 mb-3">
          Circular Workflow Engine
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-charcoal tracking-tight">
          How ReWeave Tracks the Textile Lifecycle
        </h1>
        <p className="mt-3 text-sm md:text-base text-sage-800 leading-relaxed">
          Discover how each textile batch progresses through verifiable state transitions, rule-based classification, and auditable circular recovery.
        </p>
      </div>

      {/* The 8 Lifecycle Stages */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm space-y-6">
        <h2 className="text-xl font-extrabold text-charcoal">The 8-Stage Batch Lifecycle</h2>
        
        <div className="space-y-4">
          {[
            {
              stage: 'Registered',
              color: 'border-blue-500 bg-blue-50/40',
              badge: 'bg-blue-100 text-blue-800',
              desc: 'Donor registers textile details (type, estimated kg, condition, source, pickup address, date). An initial batch ID is minted.'
            },
            {
              stage: 'Collection Pending',
              color: 'border-amber-500 bg-amber-50/40',
              badge: 'bg-amber-100 text-amber-800',
              desc: 'Field logistics route is scheduled. Collection staff can view donor address and contact details.'
            },
            {
              stage: 'Collected',
              color: 'border-indigo-500 bg-indigo-50/40',
              badge: 'bg-indigo-100 text-indigo-800',
              desc: 'Staff physically picks up the material and verifies actual collected weight in kg using calibrated portable scales.'
            },
            {
              stage: 'Classified',
              color: 'border-purple-500 bg-purple-50/40',
              badge: 'bg-purple-100 text-purple-800',
              desc: 'Staff inspects textile condition. Rule-based strategy produces a recommendation (Direct reuse, Repair, Upcycling, Recycling, or Disposal).'
            },
            {
              stage: 'Available',
              color: 'border-emerald-500 bg-emerald-50/40',
              badge: 'bg-emerald-100 text-emerald-800',
              desc: 'Material appears in the public recovery inventory. Verified organizations can browse and submit requests.'
            },
            {
              stage: 'Partially / Fully Allocated',
              color: 'border-teal-500 bg-teal-50/40',
              badge: 'bg-teal-100 text-teal-800',
              desc: 'Administrator approves requests, reserving quantity atomically. Material is transferred to the organization.'
            },
            {
              stage: 'Recovery in Progress',
              color: 'border-orange-500 bg-orange-50/40',
              badge: 'bg-orange-100 text-orange-800',
              desc: 'Organization performs sorting, washing, repair, upcycling, or fiber reclamation.'
            },
            {
              stage: 'Recovered or Disposed',
              color: 'border-forest-600 bg-forest-50/50',
              badge: 'bg-forest-100 text-forest-800',
              desc: 'Administrator verifies the final destination report. The entire collected weight is accounted for (100% auditable).'
            }
          ].map((item, idx) => (
            <div key={item.stage} className={`p-4 rounded-xl border-l-4 ${item.color} flex items-start gap-3`}>
              <div className="w-6 h-6 rounded-full bg-charcoal text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-charcoal">{item.stage}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badge}`}>Phase {idx + 1}</span>
                </div>
                <p className="mt-1 text-xs text-sage-800 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rule-Based Classification Decision Matrix */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm space-y-6">
        <h2 className="text-xl font-extrabold text-charcoal">Strategy Pattern Decision Matrix</h2>
        <p className="text-xs text-sage-800 leading-relaxed">
          Section 5 rule-based classification ensures transparent, deterministic recommendations without black-box AI errors:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <span className="font-bold text-forest-900 block">Condition: Good Condition</span>
            <span className="text-xs text-emerald-800 font-semibold block mt-1">Recommended: Donation / Direct Reuse</span>
            <p className="text-sage-700 mt-1">Direct community donation maintains highest carbon and fiber integrity.</p>
          </div>

          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <span className="font-bold text-forest-900 block">Condition: Slightly Damaged</span>
            <span className="text-xs text-blue-800 font-semibold block mt-1">Recommended: Repair and Reuse</span>
            <p className="text-sage-700 mt-1">Button replacement, minor patching, seam restitching by repair units.</p>
          </div>

          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <span className="font-bold text-forest-900 block">Condition: Heavily Damaged / Scraps</span>
            <span className="text-xs text-amber-800 font-semibold block mt-1">Recommended: Upcycling or Recycling</span>
            <p className="text-sage-700 mt-1">Denim &amp; Cotton upcycled into bags; synthetics shredded into fiberfill.</p>
          </div>

          <div className="p-4 rounded-xl bg-warmbg border border-sage-200">
            <span className="font-bold text-forest-900 block">Condition: Unusable</span>
            <span className="text-xs text-gray-800 font-semibold block mt-1">Recommended: Industrial Recycling or Controlled Disposal</span>
            <p className="text-sage-700 mt-1">Mechanical shredding where feasible; responsible energy recovery otherwise.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
