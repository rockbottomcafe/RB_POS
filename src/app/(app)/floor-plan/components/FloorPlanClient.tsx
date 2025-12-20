
'use client';
import type { Table as TableType } from '@/lib/types';
import { useState } from 'react';
import { Table } from './Table';
import { Button } from '@/components/ui/button';
import { updateTablePosition } from '@/lib/actions';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export function FloorPlanClient({ initialTables }: { initialTables: TableType[] }) {
  const [tables, setTables] = useState(initialTables);
  const [rearrangeMode, setRearrangeMode] = useState(false);
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, tableId: number) => {
    e.dataTransfer.setData('tableId', tableId.toString());
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>, x_pos: number, y_pos: number) => {
    e.preventDefault();
    const tableId = parseInt(e.dataTransfer.getData('tableId'), 10);
    
    // Prevent dropping on an occupied cell
    if (tables.some(t => t.x_pos === x_pos && t.y_pos === y_pos && t.id !== tableId)) {
        return;
    }

    setTables(prev => prev.map(t => t.id === tableId ? { ...t, x_pos, y_pos } : t));
    await updateTablePosition(tableId, x_pos, y_pos);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const gridCells = Array.from({ length: 5 * 8 }, (_, i) => {
    const y = Math.floor(i / 8) + 1;
    const x = (i % 8) + 1;
    return { x, y };
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Switch
          id="rearrange-mode"
          checked={rearrangeMode}
          onCheckedChange={setRearrangeMode}
        />
        <Label htmlFor="rearrange-mode" className="text-lg">Rearrange Mode</Label>
      </div>
       <div 
        className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 md:gap-6 p-4 md:p-6 rounded-lg border-dashed border-2 border-border bg-card min-h-[60vh]"
        >
        {gridCells.map(({ x, y }) => {
            const table = tables.find(t => t.x_pos === x && t.y_pos === y);
            return (
              <div
                key={`${x}-${y}`}
                onDrop={(e) => rearrangeMode && handleDrop(e, x, y)}
                onDragOver={rearrangeMode ? handleDragOver : undefined}
                className={cn(
                    "aspect-square border border-dashed border-border/30 rounded-lg flex items-center justify-center relative",
                    x <= 4 ? 'bg-muted/30' : 'bg-accent/30'
                )}
              >
                {table && (
                  <Table 
                    table={table} 
                    draggable={rearrangeMode} 
                    onDragStart={(e) => handleDragStart(e, table.id)} 
                  />
                )}
              </div>
            );
        })}
      </div>
      <div className="flex items-center gap-4 mt-4">
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-green-500"></div>Vacant</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-red-500"></div>Occupied</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-yellow-400"></div>Billed</div>
      </div>
    </div>
  );
}
