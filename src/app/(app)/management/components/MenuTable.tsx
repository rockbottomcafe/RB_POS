'use client';
import { useTransition } from 'react';
import type { MenuItem } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { deleteMenuItem } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Pencil, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { MenuItemDialog } from './MenuItemDialog';

const VegNonVegIndicator = ({ foodType }: { foodType: 'veg' | 'non-veg' }) => {
    const color = foodType === 'veg' ? 'border-green-500' : 'border-red-500';
    const bgColor = foodType === 'veg' ? 'bg-green-500' : 'bg-red-500';
    return (
        <div className={`w-4 h-4 border ${color} flex items-center justify-center`}>
            <div className={`w-2 h-2 rounded-full ${bgColor}`}></div>
        </div>
    );
};

export function MenuTable({ menuItems }: { menuItems: MenuItem[] }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const handleDelete = (id: number) => {
        startTransition(async () => {
            await deleteMenuItem(id);
            toast({ title: "Success", description: "Menu item deleted." });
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
            <TableHead>Food Type</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {menuItems.map((item) => (
            <TableRow key={item.id}>
              <TableCell>{item.name}</TableCell>
              <TableCell>{item.category}</TableCell>
              <TableCell>₹{item.price.toFixed(2)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                    <VegNonVegIndicator foodType={item.foodType} />
                    <span>{item.foodType.charAt(0).toUpperCase() + item.foodType.slice(1)}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <MenuItemDialog menuItem={item}>
                    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4"/></Button>
                </MenuItemDialog>
                
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={isPending}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the menu item.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(item.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
