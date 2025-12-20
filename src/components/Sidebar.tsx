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
import { ScrollArea } from './ui/scroll-area';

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
    <aside className="z-10 flex-shrink-0 w-full border-b bg-black sm:w-56 sm:border-r sm:border-b-0">
        <ScrollArea className="w-full sm:h-[calc(100vh-5rem)] whitespace-nowrap sm:whitespace-normal">
          <nav className="flex sm:flex-col items-center sm:items-stretch gap-2 p-4">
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
                      <span className='hidden sm:inline-block'>{item.label}</span>
                  </Link>
              ))}
          </nav>
        </ScrollArea>
        <div className="mt-auto p-4 hidden sm:block">
            <Link href="#">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-700 text-lg font-bold text-white">
                    N
                </div>
            </Link>
        </div>
    </aside>
  );
}
