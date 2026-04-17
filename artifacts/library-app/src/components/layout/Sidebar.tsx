import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/lib/auth';
import { 
  LayoutDashboard, 
  BookOpen, 
  ClipboardList, 
  Users, 
  Wallet, 
  Bookmark,
  LogOut,
  Library,
  BookMarked
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const adminLinks = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/books', label: 'Books', icon: BookOpen },
    { href: '/admin/issues', label: 'Issues', icon: ClipboardList },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/fines', label: 'Fines', icon: Wallet },
    { href: '/admin/reservations', label: 'Reservations', icon: Bookmark },
  ];

  const studentLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/books', label: 'Browse Books', icon: BookOpen },
    { href: '/my-books', label: 'My Books', icon: BookMarked },
    { href: '/reservations', label: 'Reservations', icon: Bookmark },
    { href: '/fines', label: 'Fines', icon: Wallet },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <div className="w-64 flex-shrink-0 border-r border-white/10 bg-black/20 backdrop-blur-xl h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,242,254,0.3)]">
            <Library size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            Nexus<span className="text-accent">LMS</span>
          </span>
        </Link>
      </div>

      <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        <div className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4 px-2">
          Menu
        </div>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href || (location.startsWith(link.href) && link.href !== '/admin' && link.href !== '/dashboard');
          
          return (
            <Link key={link.href} href={link.href}>
              <div className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 cursor-pointer group relative overflow-hidden",
                isActive 
                  ? "text-white bg-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-white/10" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}>
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-r-full shadow-[0_0_10px_#00f2fe]" />
                )}
                <Icon size={20} className={cn("transition-transform group-hover:scale-110", isActive ? "text-accent" : "")} />
                <span className="font-medium">{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/5 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/50 to-accent/50 flex items-center justify-center text-white border border-white/20">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
            <div className="text-xs text-white/50 capitalize">{user?.role}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-destructive/80 hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
