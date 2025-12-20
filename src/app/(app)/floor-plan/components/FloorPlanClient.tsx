'use client';
import type { Table as TableType } from '@/lib/types';
import { useState } from 'react';
import { Table } from './Table';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

export function FloorPlanClient({ initialTables }: { initialTables: TableType[] }) {
  const [tables, setTables] = useState(initialTables);
  const [rearrangeMode, setRearrangeMode] = useState(false);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, tableId: number) => {
    e.dataTransfer.setData('tableId', tableId.toString());
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>, x_pos: number, y_pos: number, section: 'main' | 'side') => {
    e.preventDefault();
    const tableId = parseInt(e.dataTransfer.getData('tableId'), 10);

    // Prevent dropping on an occupied cell in either section
    if (tables.some(t => t.x_pos === x_pos && t.y_pos === y_pos && t.id !== tableId)) {
        return;
    }

    setTables(prev => prev.map(t => t.id === tableId ? { ...t, x_pos, y_pos } : t));
    // This is an optimistic update. In a real app, you'd probably want to handle
    // the response from the server and potentially revert on failure.
    // await updateTablePosition(tableId, x_pos, y_pos);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const mainSectionCells = Array.from({ length: 4 * 5 }, (_, i) => {
    const y = Math.floor(i / 4) + 1;
    const x = (i % 4) + 1;
    return { x, y };
  });

  const sideSectionCells = Array.from({ length: 2 * 5 }, (_, i) => {
    const y = Math.floor(i / 2) + 1;
    const x = (i % 2) + 6; // Start x from 6 for this section
    return { x, y };
  });
  
  const renderGrid = (cells: {x: number, y: number}[], section: 'main' | 'side') => {
      const gridCols = section === 'main' ? 'grid-cols-4' : 'grid-cols-2';
      return (
        <div className={cn("grid gap-4 p-4", gridCols)}>
            {cells.map(({ x, y }) => {
                const table = tables.find(t => t.x_pos === x && t.y_pos === y);
                return (
                  <div
                    key={`${x}-${y}`}
                    onDrop={(e) => rearrangeMode && handleDrop(e, x, y, section)}
                    onDragOver={rearrangeMode ? handleDragOver : undefined}
                    className="h-28 border border-dashed border-border/30 rounded-lg flex items-center justify-center relative"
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
      )
  }

  return (
    <div className="space-y-4">
        <div className='flex justify-between items-center'>
            <div className="flex items-center space-x-2">
                <Switch
                id="rearrange-mode"
                checked={rearrangeMode}
                onCheckedChange={setRearrangeMode}
                />
                <Label htmlFor="rearrange-mode" className="text-lg">Rearrange Mode</Label>
            </div>
             <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-green-500"></div>Vacant</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-red-500"></div>Occupied</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-yellow-400"></div>Billed</div>
            </div>
        </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
            <CardContent className="p-0">
                {renderGrid(mainSectionCells, 'main')}
            </CardContent>
        </Card>
        <Card className="lg:col-span-1">
             <CardContent className="p-0">
                {renderGrid(sideSectionCells, 'side')}
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
