'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getInitials } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Camera,
  PlusCircle,
  Printer,
  Building2,
  Users,
  Tag,
  LogOut,
  ChevronLeft,
  Menu,
} from 'lucide-react';
import { useState } from 'react';

const navSections = [
  {
    label: 'NAVIGATION',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
      { icon: Package, label: 'Assets', href: '/assets' },
      { icon: Camera, label: 'Scanner', href: '/scanner' },
      { icon: PlusCircle, label: 'Add Asset', href: '/assets/new' },
      { icon: Printer, label: 'Print QR Codes', href: '/print-qr' },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { icon: Building2, label: 'Departments', href: '/departments' },
      { icon: Users, label: 'Employees', href: '/employees' },
      { icon: Tag, label: 'Categories', href: '/categories' },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 bg-slate-900 text-white rounded-xl"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-screen bg-sidebar text-sidebar-foreground z-50 flex flex-col transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-[260px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div className="flex-shrink-0 flex items-center justify-center h-9 w-9 bg-indigo-600 rounded-xl">
            <Package className="h-4.5 w-4.5 text-white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-white truncate">AssetTrack</span>
          )}
          <button
            onClick={() => {
              setCollapsed(!collapsed);
              setMobileOpen(false);
            }}
            className="ml-auto hidden lg:flex p-1 text-slate-500 hover:text-white transition-colors rounded-lg"
            aria-label="Toggle sidebar"
          >
            <ChevronLeft
              className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navSections.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {section.label}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href) && item.href !== '/assets/new');

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                          : 'text-slate-400 hover:bg-sidebar-accent hover:text-white'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <item.icon className="h-[18px] w-[18px] flex-shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Section */}
        {user && (
          <div className="border-t border-sidebar-border px-3 py-4">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 flex items-center justify-center h-9 w-9 bg-indigo-600 rounded-full text-xs font-semibold text-white">
                {getInitials(user.fullName)}
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.fullName}</p>
                  <span className="inline-block px-2 py-0.5 text-[10px] font-medium bg-sidebar-accent text-slate-400 rounded-md mt-0.5">
                    {user.role}
                  </span>
                </div>
              )}
              <button
                onClick={logout}
                className="flex-shrink-0 p-2 text-slate-500 hover:text-red-400 transition-colors rounded-lg"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
