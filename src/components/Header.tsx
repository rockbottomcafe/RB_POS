'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { LayoutGrid, ClipboardList, Settings, Table, List } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


const Logo = () => (
    <Link href="/floor-plan" className="flex items-center gap-2">
        <div className="bg-primary text-primary-foreground p-2 rounded-md">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-webhook"><path d="M18 16.98h-5.45a1.55 1.55 0 0 1-1.5-1.6V9.62a1.55 1.55 0 0 1 1.5-1.6h5.45"/><path d="M18 17a2 2 0 1 1 0-4h-4.45a.55.55 0 0 0-.5.6v5.83c0 .32.23.58.5.6H18a2 2 0 0 0 2-2.3V17Z"/><path d="M11.55 15.33 6.6 20.28a1.55 1.55 0 0 1-2.2 0l-.88-.88a1.55 1.55 0 0 1 0-2.2l4.95-4.95"/><path d="M6.6 8.45 11.55 3.5a1.55 1.55 0 0 1 2.2 0l.88.88a1.55 1.55 0 0 1 0 2.2l-4.95 4.95"/></svg>
        </div>
        <h1 className="text-xl font-bold text-foreground">Rock Bottom POS</h1>
    </Link>
)

export function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/floor-plan', label: 'Floor Plan', icon: LayoutGrid },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
            <Logo />
        </div>
        <nav className="flex items-center gap-4 text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'transition-colors hover:text-foreground/80',
                pathname === link.href ? 'text-foreground' : 'text-foreground/60'
              )}
            >
              {link.label}
            </Link>
          ))}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={cn("text-foreground/60 hover:text-foreground/80 focus:ring-0", (pathname.startsWith('/management')) && 'text-foreground')}>
                  Management
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Management</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/management/items"><ClipboardList className="mr-2"/> Menu Items</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/management/tables"><Table className="mr-2"/> Table Management</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="#"><List className="mr-2"/> Menu Categories</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-foreground/60 hover:text-foreground/80 focus:ring-0">
                  <Settings />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Settings</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="#">Printer</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="#">Logo</Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                  <Link href="#">Invoice Format</Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                  <Link href="#">Currency</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </nav>
      </div>
    </header>
  );
}
