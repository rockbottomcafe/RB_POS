
'use client';
import { useState, useMemo, useTransition } from 'react';
import type { MenuItem as MenuItemType, Table, Order, OrderItem } from '@/lib/types';
import { OrderSidebar } from './OrderSidebar';
import { MenuItem } from './MenuItem';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { clearOrderAndResetTable } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

type CurrentOrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  foodType: 'veg' | 'non-veg';
};

type PosClientProps = {
  menuItems: MenuItemType[];
  table: Table;
  initialOrder: Order | null;
  initialOrderItems: OrderItem[];
};

export function PosClient({ menuItems, table, initialOrder, initialOrderItems }: PosClientProps) {
  const [currentOrder, setCurrentOrder] = useState<CurrentOrderItem[]>(
    initialOrderItems.map(item => {
        const menuItem = menuItems.find(mi => mi.id === item.menu_item_id);
        return {
            id: item.menu_item_id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            foodType: menuItem?.foodType || 'veg',
        }
    })
  );
  const [discount, setDiscount] = useState(initialOrder?.discount || 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();
  
  const categories = useMemo(() => {
    const allCategories = menuItems.map(item => item.category);
    const uniqueCategories = [...new Set(allCategories)];
    return ['All', ...uniqueCategories];
  }, [menuItems]);

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      // Exclude MISC item from the main menu list
      return matchesCategory && matchesSearch && item.name !== 'MISC';
    });
  }, [menuItems, selectedCategory, searchTerm]);

  const addToOrder = (item: MenuItemType, quantity: number = 1, price?: number) => {
    setCurrentOrder(prevOrder => {
      const existingItem = prevOrder.find(orderItem => orderItem.id === item.id);
      if (existingItem) {
         // If a price is provided (for MISC item), update it. Otherwise, increment quantity.
        if (price !== undefined) {
          return prevOrder.map(orderItem =>
            orderItem.id === item.id ? { ...orderItem, price: price, quantity: quantity } : orderItem
          );
        }
        return prevOrder.map(orderItem =>
          orderItem.id === item.id ? { ...orderItem, quantity: orderItem.quantity + quantity } : orderItem
        );
      }
      return [...prevOrder, { ...item, quantity: 1, price: price ?? item.price }];
    });
  };

  const updateQuantity = (itemId: number, quantity: number) => {
    // We don't want the quantity to go below 0
    const newQuantity = Math.max(0, quantity);
    if (newQuantity === 0) {
        removeItemFromOrder(itemId);
        return;
    }
    
    setCurrentOrder(prevOrder =>
      prevOrder.map(item => (item.id === itemId ? { ...item, quantity: newQuantity } : item))
    );
  };

  const updatePrice = (itemId: number, price: number) => {
    const newPrice = Math.max(0, price);
    setCurrentOrder(prevOrder =>
      prevOrder.map(item => (item.id === itemId ? { ...item, price: newPrice } : item))
    );
  };
  
  const removeItemFromOrder = (itemId: number) => {
      setCurrentOrder(prevOrder => prevOrder.filter(item => item.id !== itemId));
  };


  const handleClearOrder = () => {
    if (!initialOrder?.id) {
        setCurrentOrder([]);
        setDiscount(0);
        toast({ title: 'Success', description: 'Order cleared.' });
        return;
    }

    startTransition(async () => {
        try {
            await clearOrderAndResetTable(table.id, initialOrder.id);
            toast({ title: 'Success', description: 'Order cleared and table is now vacant.' });
            router.push('/floor-plan');
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to clear order.', variant: 'destructive' });
        }
    });
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
      <div className="xl:col-span-3">
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold font-headline">Table: {table.name}</h1>
            <Button asChild variant="default">
                <Link href="/floor-plan">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Biller
                </Link>
            </Button>
        </div>
        <div className="my-4 flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Search menu..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="max-w-xs"
          />
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex items-center gap-2 pb-2">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category)}
                  className="shrink-0"
                >
                  {category}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </div>
        <ScrollArea className="h-[calc(100vh-250px)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredMenuItems.map(item => (
              <MenuItem key={item.id} item={item} onAddToOrder={() => addToOrder(item)} />
            ))}
          </div>
        </ScrollArea>
      </div>
      <div>
        <OrderSidebar
          orderItems={currentOrder}
          onUpdateQuantity={updateQuantity}
          onUpdatePrice={updatePrice}
          onClearOrder={handleClearOrder}
          onRemoveItem={removeItemFromOrder}
          onAddItem={addToOrder}
          tableId={table.id}
          tableStatus={table.status}
          tableOccupiedAt={table.occupied_at}
          orderId={initialOrder?.id}
          discount={discount}
          onDiscountChange={setDiscount}
          menuItems={menuItems}
        />
      </div>
    </div>
  );
}
