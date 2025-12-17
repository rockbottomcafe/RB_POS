'use client';

import { useState, useTransition, ReactNode } from 'react';
import type { MenuItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { addMenuItem, updateMenuItem } from '@/lib/actions';

type MenuItemDialogProps = {
  children: ReactNode;
  menuItem?: MenuItem;
};

export function MenuItemDialog({ children, menuItem }: MenuItemDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  
  const [name, setName] = useState(menuItem?.name || '');
  const [category, setCategory] = useState(menuItem?.category || '');
  const [price, setPrice] = useState(menuItem?.price || 0);
  const [foodType, setFoodType] = useState<'veg' | 'non-veg'>(menuItem?.foodType || 'veg');

  const handleSubmit = () => {
    if (!name || !category || price <= 0) {
        toast({ title: "Error", description: "Please fill all required fields.", variant: "destructive"});
        return;
    }

    startTransition(async () => {
        try {
            if (menuItem) {
                await updateMenuItem(menuItem.id, { name, category, price, foodType });
                toast({ title: 'Success', description: 'Menu item updated.' });
            } else {
                await addMenuItem({ name, category, price, foodType });
                toast({ title: 'Success', description: 'Menu item added.' });
            }
            setIsOpen(false);
        } catch (error) {
            toast({ title: "Error", description: "Something went wrong.", variant: "destructive"});
        }
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{menuItem ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
          <DialogDescription>
            {menuItem ? 'Make changes to the menu item here.' : 'Add a new item to your menu.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Name</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">Category</Label>
            <Input id="category" value={category} onChange={e => setCategory(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">Price</Label>
            <Input id="price" type="number" value={price} onChange={e => setPrice(Number(e.target.value))} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="foodType" className="text-right">Food Type</Label>
            <Select onValueChange={(value: 'veg' | 'non-veg') => setFoodType(value)} defaultValue={foodType}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="veg">Veg</SelectItem>
                    <SelectItem value="non-veg">Non-Veg</SelectItem>
                </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
