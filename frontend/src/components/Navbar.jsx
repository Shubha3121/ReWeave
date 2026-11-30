import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  Recycle,
  Bell,
  CheckCheck,
  User,
  LogOut,
  Sparkles,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  Leaf
} from 'lucide-react';

export default function Navbar({ onToggleSidebar, activePage, setActivePage }) {
  const { user, logout, quickLogin, demoAccounts, isAuthenticated } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleDemoSwitch = async (roleKey) => {
    setShowDemoMenu(false);
    await quickLogin(roleKey);
    setActivePage('dashboard');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'collector':
      case 'collection_staff':
      case 'admin':
      case 'organization':
        return <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">Collector</span>;
      case 'donor':
      default:
        return <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-forest-100 text-forest-800">Donor</span>;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sage-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand + Toggle */}
        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button
              onClick={onToggleSidebar}
              className="md:hidden p-2 rounded-lg text-sage-700 hover:bg-sage-100 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div
            onClick={() => setActivePage(isAuthenticated ? 'dashboard' : 'landing')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-sm group-hover:bg-forest-900 transition-colors">
              <Recycle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg text-forest-900 tracking-tight">ReWeave</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-forest-700 bg-forest-50 px-2 py-0.5 rounded border border-forest-200">
                  <Leaf className="w-3 h-3" /> SDG 12
                </span>
              </div>
              <p className="text-[10px] text-sage-600 font-medium -mt-1 hidden sm:block">Textile Waste Recovery & Reuse</p>
            </div>
          </div>
        </div>

        {/* Center / Navigation Links for Public View */}
        {!isAuthenticated && (
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setActivePage('landing')}
              className={`text-sm font-semibold transition-colors ${activePage === 'landing' ? 'text-forest-800' : 'text-sage-700 hover:text-forest-800'}`}
            >
              Home
            </button>
            <button
              onClick={() => setActivePage('about')}
              className={`text-sm font-semibold transition-colors ${activePage === 'about' ? 'text-forest-800' : 'text-sage-700 hover:text-forest-800'}`}
            >
              Project & OOAD
            </button>
            <button
              onClick={() => setActivePage('how-it-works')}
              className={`text-sm font-semibold transition-colors ${activePage === 'how-it-works' ? 'text-forest-800' : 'text-sage-700 hover:text-forest-800'}`}
            >
              How It Works
            </button>
          </nav>
        )}

        {/* Right Action Tools */}
        <div className="flex items-center gap-3">
          
          {/* Quick Demo Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-sage-50 hover:bg-sage-100 text-forest-800 border border-sage-300 transition-colors"
              title="Switch demo account for testing"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">Demo Switcher</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {showDemoMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-sage-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-1.5 border-b border-sage-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sage-600">Quick Demo Accounts</p>
                  <p className="text-xs text-gray-500">1-click instant login for viva review</p>
                </div>
                {Object.entries(demoAccounts).map(([key, acc]) => (
                  <button
                    key={key}
                    onClick={() => handleDemoSwitch(key)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-forest-50 text-charcoal flex items-center justify-between transition-colors"
                  >
                    <span className="font-medium">{acc.label}</span>
                    <span className="text-[10px] text-sage-600 font-mono">1-click</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Authenticated Controls */}
          {isAuthenticated ? (
            <>
              {/* Notifications Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="relative p-2 rounded-lg text-sage-700 hover:bg-sage-100 hover:text-forest-800 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-bounce">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-xl shadow-xl border border-sage-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-sage-100 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-charcoal">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-[11px] text-forest-700 hover:underline flex items-center gap-1"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-sage-50">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-sage-600 text-center">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <div
                            key={n.notificationId}
                            onClick={() => markAsRead(n.notificationId)}
                            className={`p-3 text-xs hover:bg-sage-50 transition-colors cursor-pointer ${
                              !n.isRead ? 'bg-forest-50/50' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold text-charcoal">
                              <span>{n.title}</span>
                              <span className="text-[10px] text-sage-500 font-normal">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="mt-1 text-sage-700 leading-snug">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-sage-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left hidden lg:block">
                    <div className="text-xs font-bold text-charcoal leading-none">{user.name}</div>
                    <div className="mt-0.5">{getRoleBadge(user.role)}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-sage-600" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-sage-200 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-sage-100 lg:hidden">
                      <div className="text-xs font-bold text-charcoal">{user.name}</div>
                      <div className="text-[11px] text-gray-500 truncate">{user.email}</div>
                      <div className="mt-1">{getRoleBadge(user.role)}</div>
                    </div>
                    
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        setActivePage('profile');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-charcoal hover:bg-forest-50 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-sage-600" /> Profile & Account
                    </button>
                    
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        logout();
                        setActivePage('landing');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-sage-100"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActivePage('login')}
                className="text-xs font-semibold px-3 py-2 rounded-lg text-forest-800 hover:bg-forest-50 transition-colors"
              >
                Log In
              </button>
              <button
                onClick={() => setActivePage('register')}
                className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-forest-800 hover:bg-forest-900 text-white shadow-sm transition-colors"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
