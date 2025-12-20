'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Settings,
  BookOpen,
  HelpCircle,
  BarChart,
  Wifi,
  User,
  Table as TableIcon,
  Coffee,
  History
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/floor-plan', label: 'Dine In', icon: TableIcon },
  { href: '/management/items', label: 'Menu Management', icon: BookOpen },
  { href: '/management/tables', label: 'Table Management', icon: Settings },
  { href: '/history', label: 'Order History', icon: History },
  { href: '/reports', label: 'Reports', icon: BarChart },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '#', label: 'Profile', icon: User },
  { href: '#', label: 'Help', icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-56 flex-col border-r bg-black sm:flex">
        <div className="flex h-20 shrink-0 items-center px-6">
            {/* This space is intentionally left to align with the header */}
        </div>
        <nav className="flex-1 space-y-2 px-4">
            {navItems.map((item) => (
                <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-300 transition-all hover:text-white hover:bg-gray-800",
                        pathname.startsWith(item.href) && item.href !== '#' && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-white'
                    )}
                >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                </Link>
            ))}
        </nav>
        <div className="mt-auto p-4">
            <Link href="#">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-700 text-lg font-bold text-white">
                    N
                </div>
            </Link>
        </div>
    </aside>
  );
}
