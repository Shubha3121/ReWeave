import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  Layers,
  MapPin,
  ClipboardCheck,
  Search,
  Inbox,
  FileCheck2,
  FolderSync,
  Building2,
  Users,
  PieChart,
  BarChart3,
  BookmarkPlus,
  Compass,
  FileText
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose, activePage, setActivePage }) {
  const { user, isDonor, isCollector } = useAuth();

  const getLinks = () => {
    if (isDonor) {
      return [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'register-batch', label: 'Register Waste', icon: PlusCircle },
        { id: 'my-donations', label: 'My Donations', icon: Package },
        { id: 'donor-impact', label: 'Personal Impact', icon: Compass },
        { id: 'profile', label: 'My Profile', icon: Building2 },
      ];
    }
    if (isCollector) {
      return [
        { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
        { id: 'collector-pickups', label: 'Scheduled Pickups', icon: MapPin },
        { id: 'inventory', label: 'Recovered Materials', icon: Layers },
        { id: 'reports', label: 'Sustainability Reports', icon: BarChart3 },
        { id: 'profile', label: 'My Profile', icon: Building2 },
      ];
    }
    return [];
  };

  const links = getLinks();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-30 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed md:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 bg-white border-r border-sage-200 transition-transform duration-300 ease-in-out md:translate-x-0 overflow-y-auto flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-sage-600">
            {user?.role?.replace('_', ' ')} workspace
          </div>
          <nav className="mt-2 space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    if (onClose) onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-forest-800 text-white shadow-sm'
                      : 'text-sage-800 hover:bg-forest-50 hover:text-forest-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-sage-600'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom SDG 12 Badge */}
        <div className="p-4 border-t border-sage-100 bg-warmbg/60 m-3 rounded-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-forest-900">
            <span className="w-2 h-2 rounded-full bg-forest-600" />
            UN SDG Target 12.5
          </div>
          <p className="mt-1 text-[11px] text-sage-700 leading-tight">
            Substantially reduce waste generation through prevention, reduction, recycling and reuse.
          </p>
        </div>
      </aside>
    </>
  );
}
