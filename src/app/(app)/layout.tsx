'use client';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // if (!loading && !user) {
    //   router.push('/login');
    // }
  }, [user, loading, router]);

  // if (loading || !user) {
  //   return (
  //       <div className="flex min-h-screen w-full flex-col bg-muted/40">
  //           <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-16">
  //               <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card px-4 sm:px-6">
  //                   <Skeleton className="h-10 w-48" />
  //                   <div className="flex-1" />
  //                   <Skeleton className="h-10 w-24" />
  //                   <Skeleton className="h-10 w-24" />
  //               </header>
  //               <main className="p-4 sm:px-6 sm:py-0">
  //                   <div className="space-y-4">
  //                       <Skeleton className="h-10 w-1/4" />
  //                       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
  //                           <Skeleton className="h-24" />
  //                           <Skeleton className="h-24" />
  //                           <Skeleton className="h-24" />
  //                           <Skeleton className="h-24" />
  //                           <Skeleton className="h-24" />
  //                       </div>
  //                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
  //                           <Skeleton className="lg:col-span-4 h-80" />
  //                           <Skeleton className="lg:col-span-3 h-80" />
  //                       </div>
  //                   </div>
  //               </main>
  //           </div>
  //       </div>
  //   );
  // }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <Sidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-16">
        <Header />
        <main className="p-4 sm:px-6 sm:py-0">{children}</main>
      </div>
    </div>
  );
}
