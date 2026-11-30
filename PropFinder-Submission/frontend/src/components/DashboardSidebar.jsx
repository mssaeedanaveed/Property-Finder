import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Heart,
  Search,
  MessageSquare,
  User,
  Building2,
  PlusCircle,
  Users,
  ShieldCheck,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react';

const DashboardSidebar = () => {
  const { user, isAdmin, isAgent, isBuyer } = useAuth();

  const getLinks = () => {
    if (isAdmin) {
      return [
        { to: '/admin/dashboard', label: 'Admin Overview', icon: LayoutDashboard },
        { to: '/admin/properties', label: 'Property Approvals', icon: Building2 },
        { to: '/admin/users', label: 'User Management', icon: Users },
        { to: '/dashboard/profile', label: 'My Profile', icon: User },
      ];
    }

    if (isAgent) {
      return [
        { to: '/agent/dashboard', label: 'Agent Overview', icon: LayoutDashboard },
        { to: '/agent/properties', label: 'My Listings', icon: Building2 },
        { to: '/agent/properties/new', label: 'Add New Property', icon: PlusCircle },
        { to: '/agent/inquiries', label: 'Client Inquiries', icon: MessageSquare },
        { to: '/dashboard/profile', label: 'Agent Profile', icon: User },
      ];
    }

    // Buyer / Renter default
    return [
      { to: '/dashboard', label: 'Buyer Overview', icon: LayoutDashboard },
      { to: '/dashboard/favorites', label: 'Saved Properties', icon: Heart },
      { to: '/dashboard/saved-searches', label: 'Saved Searches', icon: Search },
      { to: '/dashboard/inquiries', label: 'My Inquiries', icon: MessageSquare },
      { to: '/dashboard/profile', label: 'Account Profile', icon: User },
    ];
  };

  const links = getLinks();

  return (
    <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 md:min-h-[calc(100vh-4rem)]">
      {/* User Info Capsule */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl mb-5 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-[#1e3a5f] text-white flex items-center justify-center font-bold text-sm">
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="truncate">
          <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
          <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-teal-700 bg-teal-100/60 px-1.5 py-0.2 rounded">
            {user?.role}
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/dashboard' || link.to === '/agent/dashboard' || link.to === '/admin/dashboard'}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#1e3a5f] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default DashboardSidebar;
