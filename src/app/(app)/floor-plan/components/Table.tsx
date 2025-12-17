'use client';
import type { Table as TableType } from '@/lib/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface TableProps extends React.HTMLAttributes<HTMLDivElement> {
  table: TableType;
}

const statusColors = {
  Vacant: 'bg-green-500 hover:bg-green-600 border-green-700',
  Occupied: 'bg-red-500 hover:bg-red-600 border-red-700',
  Billed: 'bg-yellow-400 hover:bg-yellow-500 border-yellow-600',
};

const formatDuration = (seconds: number) => {
  if (seconds < 0) seconds = 0;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  let parts = [];
  if (h > 0) parts.push(`${h}`.padStart(2, '0'));
  parts.push(`${m}`.padStart(2, '0'));
  parts.push(`${s}`.padStart(2, '0'));
  
  return parts.join(':');
};


const TableTimer = ({ occupiedAt }: { occupiedAt: string }) => {
  const [duration, setDuration] = useState('');

  useEffect(() => {
    const updateTimer = () => {
       // Append 'Z' to indicate UTC and prevent local time conversion issues
      const occupiedTime = new Date(occupiedAt.endsWith('Z') ? occupiedAt : occupiedAt + 'Z').getTime();
      const now = new Date().getTime();
      const diffInSeconds = Math.max(0, Math.floor((now - occupiedTime) / 1000));
      setDuration(formatDuration(diffInSeconds));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000); // Update every second
    return () => clearInterval(interval);
  }, [occupiedAt]);

  return (
    <div className="text-xs md:text-sm text-white/90 mt-1 font-mono tracking-wider">
      <span>{duration}</span>
    </div>
  );
};


export function Table({ table, className, ...props }: TableProps) {
  const content = (
    <div
      className={cn(
        'w-full h-full p-2 rounded-xl flex flex-col items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer border-2',
        statusColors[table.status],
        props.draggable && 'cursor-grab active:cursor-grabbing scale-105 shadow-2xl',
        className
      )}
      {...props}
    >
      <span className="text-2xl md:text-4xl font-bold text-white tracking-wider" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}>{table.name}</span>
      <span className="text-xs md:text-sm text-white/80 font-medium">{table.status}</span>
      {(table.status === 'Occupied' || table.status === 'Billed') && table.occupied_at && (
        <TableTimer occupiedAt={table.occupied_at} />
      )}
    </div>
  );

  if (props.draggable) {
    return content;
  }

  return (
    <Link href={`/pos/${table.id}`} className="w-full h-full transform hover:scale-105 transition-transform duration-200">
      {content}
    </Link>
  );
}
