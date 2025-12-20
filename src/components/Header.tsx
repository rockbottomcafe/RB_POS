'use client';
import Link from 'next/link';
import { Button } from './ui/button';
import { Bell, BarChart, BookOpen, HelpCircle, History, LayoutDashboard, Settings, Table as TableIcon, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/firebase';
import { Skeleton } from './ui/skeleton';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const DefaultLogo = () => (
    <div className="w-10 h-10 rounded-full bg-red-600 flex flex-col items-center justify-center text-white p-1">
        <div className="text-[0.5rem] font-bold leading-none">PREMIUM</div>
        <div className="text-sm font-extrabold leading-tight tracking-tighter">Rock</div>
        <div className="text-sm font-extrabold leading-tight tracking-tighter">Bott..m</div>
        <div className="text-[0.4rem] font-semibold leading-none">COFFEE HOUSE</div>
    </div>
);


const Logo = () => {
    const [logo, setLogo] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const savedLogo = localStorage.getItem('cafe-logo');
        setLogo(savedLogo);
        
        const handleStorageChange = () => {
            const savedLogo = localStorage.getItem('cafe-logo');
            setLogo(savedLogo);
        };
        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    if (!isClient) {
      return (
        <div className="flex items-center gap-2">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div>
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-24 mt-1" />
            </div>
        </div>
      )
    }

    return (
        <Link href="/dashboard" className="flex items-center gap-2">
            {logo ? (
                <div className="w-10 h-10 relative">
                    <Image src={logo} alt="Cafe Logo" layout="fill" objectFit="contain" className="rounded-md" />
                </div>
            ) : (
                <DefaultLogo />
            )}
            <div>
                <h1 className="text-lg font-bold text-foreground">Cafe Rock Bottom</h1>
                <p className='text-xs font-semibold text-primary tracking-wider'>COFFEE HOUSE</p>
            </div>
        </Link>
    );
};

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
  

const HeaderClientContent = () => {
    const { signOut, user } = useAuth();
    const [isClient, setIsClient] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setIsClient(true);
    }, []);

    return (
        <>
            <div className='block'>
                <Logo />
            </div>
            <div className="flex-1" />
            <nav className='hidden lg:flex items-center gap-2'>
                {navItems.map(item => (
                    <Button key={item.label} asChild variant="ghost" className={cn(
                        "hover:text-primary text-base font-semibold px-3 py-2",
                        pathname.startsWith(item.href) && item.href !== '#' && 'text-primary'
                        )}>
                        <Link href={item.href}>
                            {item.label}
                        </Link>
                    </Button>
                ))}
            </nav>
             <div className="hidden sm:block h-8 border-l border-gray-300 mx-4"></div>
            <div className='hidden sm:flex items-center gap-2 text-sm text-muted-foreground'>
                <div>
                    <div>Call For Support</div>
                    <div className='font-bold text-foreground'>+91 8490900456</div>
                </div>
            </div>
            <div className="flex items-center gap-2 md:gap-2 lg:gap-4 ml-auto sm:ml-4">
                <Button variant="outline" size="icon">
                <Bell className="h-5 w-5" />
                <span className="sr-only">Toggle notifications</span>
                </Button>
                {isClient && user && (
                    <Button variant="destructive" onClick={signOut}>
                        Log Out
                    </Button>
                )}
            </div>
        </>
    )
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b bg-card px-4 sm:px-6 w-full">
        <HeaderClientContent />
    </header>
  );
}
