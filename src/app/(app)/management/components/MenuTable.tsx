'use client';
import { useState, useTransition } from 'react';
import type { MenuItem } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { updateMenuItem } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, Ban } from 'lucide-react';
import { Card } from '@/components/ui/card';

const EditableCell = ({ value, onSave, type = 'text', isTax = false }: { value: string | number; onSave: (newValue: string | number) => void; type?: string, isTax?: boolean }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentValue, setCurrentValue] = useState(isTax ? (Number(value) * 100).toString() : String(value));
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(() => {
        onSave(currentValue);
        setIsEditing(false);
    });
  };
  
  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          value={currentValue}
          onChange={(e) => setCurrentValue(e.target.value)}
          className="h-8"
          type={type}
          step={type === 'number' ? '0.01' : undefined}
        />
        <Button size="icon" className="h-8 w-8 shrink-0" onClick={handleSave} disabled={isPending}><Save className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => setIsEditing(false)}><Ban className="w-4 h-4" /></Button>
      </div>
    );
  }

  const displayValue = () => {
    if (isTax) {
        return `${(typeof value === 'number' ? value : 0) * 100}%`;
    }
    if (type === 'number') {
        return `₹${Number(value).toFixed(2)}`;
    }
    return value;
  }

  return (
    <div onClick={() => setIsEditing(true)} className="cursor-pointer min-h-[32px] flex items-center">
      {displayValue()}
    </div>
  );
};


export function MenuTable({ menuItems }: { menuItems: MenuItem[] }) {
    const { toast } = useToast();
    const [_, startTransition] = useTransition();

    const handleUpdate = (id: number, updates: Partial<MenuItem>) => {
        startTransition(async () => {
            await updateMenuItem(id, updates);
            toast({ title: "Success", description: "Menu item updated." });
        });
    };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Tax (%)</TableHead>
            <TableHead>Food Type</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {menuItems.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <EditableCell value={item.name} onSave={(newValue) => handleUpdate(item.id, { name: newValue as string })} />
              </TableCell>
              <TableCell>
                <EditableCell value={item.category} onSave={(newValue) => handleUpdate(item.id, { category: newValue as string })} />
              </TableCell>
              <TableCell>
                <EditableCell value={item.price} type="number" onSave={(newValue) => handleUpdate(item.id, { price: parseFloat(newValue as string) })} />
              </TableCell>
               <TableCell>
                <EditableCell 
                    value={item.tax} 
                    type="number"
                    isTax={true}
                    onSave={(newValue) => handleUpdate(item.id, { tax: parseFloat(newValue as string) / 100 })} 
                />
              </TableCell>
              <TableCell>
                <Select
                    defaultValue={item.foodType}
                    onValueChange={(value) => handleUpdate(item.id, { foodType: value as 'veg' | 'non-veg' })}
                >
                    <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="veg">Veg</SelectItem>
                        <SelectItem value="non-veg">Non-Veg</SelectItem>
                    </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
