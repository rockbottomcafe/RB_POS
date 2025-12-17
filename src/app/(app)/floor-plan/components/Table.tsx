'use client';
import type { Table as TableType } from '@/lib/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';

interface TableProps extends React.HTMLAttributes<HTMLDivElement> {
  table: TableType;
}

const statusColors = {
  Vacant: 'bg-green-500 hover:bg-green-600',
  Occupied: 'bg-red-500 hover:bg-red-600',
  Billed: 'bg-yellow-400 hover:bg-yellow-500',
};

const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
};

const TableTimer = ({ occupiedAt }: { occupiedAt: string }) => {
  const [duration, setDuration] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const occupiedTime = new Date(occupiedAt).getTime();
      const now = new Date().getTime();
      const diffInSeconds = Math.floor((now - occupiedTime) / 1000);
      setDuration(formatDuration(diffInSeconds));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [occupiedAt]);

  return (
    <div className="flex items-center gap-1 text-xs text-white/80 mt-1">
      <Timer className="w-3 h-3" />
      <span>{duration}</span>
    </div>
  );
};


export function Table({ table, className, ...props }: TableProps) {
  const content = (
    <div
      className={cn(
        'w-full h-full p-2 rounded-lg flex flex-col items-center justify-center transition-colors shadow-lg cursor-pointer',
        statusColors[table.status],
        props.draggable && 'cursor-grab active:cursor-grabbing',
        className
      )}
      {...props}
    >
      <span className="text-3xl font-bold text-white">{table.name}</span>
      <span className="text-sm text-white/80">{table.status}</span>
      {(table.status === 'Occupied' || table.status === 'Billed') && table.occupied_at && (
        <TableTimer occupiedAt={table.occupied_at} />
      )}
    </div>
  );

  if (props.draggable) {
    return content;
  }

  return (
    <Link href={`/pos/${table.id}`} className="w-full h-full">
      {content}
    </Link>
  );
}
