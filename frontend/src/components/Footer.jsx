import React from 'react';
import { Recycle, Heart, Globe, Shield } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="bg-white border-t border-sage-200 mt-16 text-sage-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-forest-800 text-white flex items-center justify-center">
                <Recycle className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base text-forest-900">ReWeave</span>
            </div>
            <p className="mt-2 text-sage-700 max-w-md leading-relaxed">
              Textile Waste Recovery and Material Reuse System. An Object-Oriented Analysis and Development (OOAD) project supporting United Nations Sustainable Development Goal 12: Responsible Consumption and Production.
            </p>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-bold text-charcoal uppercase tracking-wider text-[11px]">System Architecture</h4>
            <ul className="mt-3 space-y-2">
              <li><button onClick={() => setActivePage('about')} className="hover:text-forest-800 transition-colors">OOAD Class Diagram &amp; CRC</button></li>
              <li><button onClick={() => setActivePage('how-it-works')} className="hover:text-forest-800 transition-colors">Rule-Based Classification</button></li>
              <li><button onClick={() => setActivePage('about')} className="hover:text-forest-800 transition-colors">Design Patterns (GoF)</button></li>
              <li><button onClick={() => setActivePage('about')} className="hover:text-forest-800 transition-colors">SDG 12 Indicators</button></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-bold text-charcoal uppercase tracking-wider text-[11px]">User Roles</h4>
            <ul className="mt-3 space-y-2">
              <li><span className="text-sage-600">Donors (Households &amp; Stores)</span></li>
              <li><span className="text-sage-600">Collection &amp; Logistics Staff</span></li>
              <li><span className="text-sage-600">Recovery Organizations</span></li>
              <li><span className="text-sage-600">System Administrators</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-sage-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-sage-600 text-[11px]">
          <div>
            &copy; 2026 ReWeave Platform. Academic Project for OOAD.
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-forest-700" /> Role-Based Access Control</span>
            <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-forest-700" /> Circular Textile Economy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
