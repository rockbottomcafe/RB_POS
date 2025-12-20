'use client';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ReactNode } from 'react';

export default function AppLayout({ children }: { children: ReactNode }) {

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <Header />
      <div className="flex flex-col sm:flex-row">
        <Sidebar />
        <main className="flex-1 p-4 sm:px-6 sm:py-4">{children}</main>
      </div>
    </div>
  );
}
