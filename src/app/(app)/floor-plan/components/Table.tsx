'use client';
import type { Table as TableType } from '@/lib/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface TableProps extends React.HTMLAttributes<HTMLDivElement> {
  table: TableType;
}

const statusColors = {
  Vacant: 'bg-green-500 hover:bg-green-600',
  Occupied: 'bg-red-500 hover:bg-red-600',
  Billed: 'bg-yellow-400 hover:bg-yellow-500',
};

export function Table({ table, className, ...props }: TableProps) {
  const content = (
    <div
      className={cn(
        'w-full h-full rounded-lg flex flex-col items-center justify-center transition-colors shadow-lg cursor-pointer',
        statusColors[table.status],
        props.draggable && 'cursor-grab active:cursor-grabbing',
        className
      )}
      {...props}
    >
      <span className="text-xl font-bold text-white">{table.name}</span>
      <span className="text-xs text-white/80">{table.status}</span>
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
