
'use client';

import { useMemo, useTransition, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { markAsBilled, modifyOrder } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
} from '@/components/ui/alert-dialog';
import type { TableStatus, MenuItem } from '@/lib/types';
import { Trash2 } from 'lucide-react';
import { PaymentDialog } from './PaymentDialog';


const formatDuration = (seconds: number) => {
  if (seconds < 0) seconds = 0;
  const m = Math.round(seconds / 60);
  return `${m} min`;
};


const OrderTimer = ({ occupiedAt }: { occupiedAt: string | null }) => {
  const [duration, setDuration] = useState('0 min');

  useEffect(() => {
    if (!occupiedAt) {
        setDuration('0 min');
        return;
    };

    const updateTimer = () => {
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
    <span className="font-mono tracking-wider">{duration}</span>
  );
};


type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type OrderSidebarProps = {
  orderItems: OrderItem[];
  onUpdateQuantity: (itemId: number, quantity: number) => void;
  onUpdatePrice: (itemId: number, price: number) => void;
  onRemoveItem: (itemId: number) => void;
  onClearOrder: () => void;
  onAddItem: (item: MenuItem, quantity: number, price?: number) => void;
  tableId: number;
  tableStatus: TableStatus;
  tableOccupiedAt: string | null;
  orderId?: number;
  discount: number;
  onDiscountChange: (discount: number) => void;
  menuItems: MenuItem[];
};

export function OrderSidebar({
  orderItems,
  onUpdateQuantity,
  onUpdatePrice,
  onRemoveItem,
  onClearOrder,
  onAddItem,
  tableId,
  tableStatus,
  tableOccupiedAt,
  orderId,
  discount,
  onDiscountChange,
  menuItems,
}: OrderSidebarProps) {
  const [isPending, startTransition] = useTransition();
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const subtotal = useMemo(
    () => orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [orderItems]
  );
  const total = useMemo(() => subtotal - discount, [subtotal, discount]);

  const handlePlaceOrder = () => {
    startTransition(async () => {
      const orderData = orderItems.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        price: item.price,
      }));
      const result = await modifyOrder(tableId, orderData, discount);
      if (result) {
        toast({
          title: 'Success',
          description: 'Order placed/updated successfully.',
        });
        router.refresh();
      } else {
        toast({
          title: 'Error',
          description: 'Failed to place order.',
          variant: 'destructive',
        });
      }
    });
  };

  const handlePrintBill = () => {
    if (!orderId) {
      toast({
        title: 'Error',
        description: 'Please place the order first.',
        variant: 'destructive',
      });
      return;
    }
    startTransition(async () => {
      await markAsBilled(orderId, tableId);

      // Create an iframe to print
      const iframe = document.createElement('iframe');
      iframe.style.position = 'absolute';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.src = `/print/${orderId}`;
      document.body.appendChild(iframe);

      iframe.onload = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.error('Print failed', e);
          toast({
            title: 'Print Failed',
            description: 'Could not open print dialog.',
            variant: 'destructive',
          });
        }
        // The iframe can be removed after a short delay
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 2000);
      };

      toast({
        title: 'Success',
        description: 'Table marked as Billed. Printing...',
      });
      router.refresh();
    });
  };

  const handleAddMiscCharge = () => {
    if (!tableOccupiedAt) {
      toast({
        title: 'Cannot Add Charge',
        description: 'The table is not occupied yet.',
        variant: 'destructive',
      });
      return;
    }
    const miscItem = menuItems.find(item => item.name === 'MISC');
    if (!miscItem) {
        toast({
            title: 'Error',
            description: 'MISC item not found in menu.',
            variant: 'destructive',
        });
        return;
    }

    const occupiedTime = new Date(tableOccupiedAt.endsWith('Z') ? tableOccupiedAt : tableOccupiedAt + 'Z').getTime();
    const now = new Date().getTime();
    const diffInSeconds = Math.max(0, Math.floor((now - occupiedTime) / 1000));
    const durationInMinutes = Math.round(diffInSeconds / 60);
    const miscPrice = 2.5 * durationInMinutes;

    onAddItem(miscItem, 1, miscPrice);
  };


  return (
    <>
    <Card className="sticky top-24 h-[calc(100vh-12rem)] flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline">Current Order</CardTitle>
      </CardHeader>
      
      <ScrollArea className="flex-grow">
        <CardContent className="space-y-4">
            {orderItems.length === 0 ? (
            <p className="text-muted-foreground text-center">No items in order.</p>
            ) : (
                orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between items-start gap-2">
                      <div className='flex-grow'>
                          <p className="font-medium leading-tight">{item.name}</p>
                           <div className="flex items-center gap-1">
                            <span className="text-sm text-muted-foreground">₹</span>
                            <Input
                                type="number"
                                value={item.price.toFixed(2)}
                                onChange={(e) => onUpdatePrice(item.id, parseFloat(e.target.value) || 0)}
                                className="w-20 h-7 text-sm px-1"
                                disabled={item.name === 'MISC'}
                            />
                           </div>
                      </div>
                      <div className="flex items-center gap-1">
                          <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={item.name === 'MISC'}
                          >
                          -
                          </Button>
                          <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value) || 0)}
                          className="w-12 h-7 text-center px-1"
                          readOnly={item.name === 'MISC'}
                          />
                          <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={item.name === 'MISC'}
                          >
                          +
                          </Button>
                          <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => onRemoveItem(item.id)}
                          >
                              <Trash2 className="h-4 w-4" />
                          </Button>
                      </div>
                    </div>
                ))
            )}
        </CardContent>
      </ScrollArea>
        
      <CardFooter className="mt-auto flex-shrink-0 flex flex-col gap-2 pt-4 border-t">
        <div className="w-full space-y-2">
            <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
                <Label htmlFor="discount">Discount</Label>
                <Input
                id="discount"
                type="number"
                value={discount}
                onChange={(e) => onDiscountChange(parseFloat(e.target.value) || 0)}
                className="w-24 h-8"
                placeholder="0.00"
                />
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
                <span>Duration</span>
                <OrderTimer occupiedAt={(tableStatus === 'Occupied' || tableStatus === 'Billed') ? tableOccupiedAt : null} />
            </div>
            <Button
                size="sm"
                className="w-full bg-yellow-400 text-yellow-900 hover:bg-yellow-500"
                onClick={handleAddMiscCharge}
                disabled={tableStatus === 'Vacant'}
            >
                Add MISC Charges
            </Button>
        </div>
        <div className="w-full flex flex-col gap-2 pt-2 mt-2 border-t">
            <Button
              className="w-full bg-yellow-400 text-yellow-900 hover:bg-yellow-500"
              onClick={handlePlaceOrder}
              disabled={isPending || orderItems.length === 0}
            >
              {isPending ? 'Placing Order...' : 'Place / Update Order'}
            </Button>
            <div className="grid grid-cols-2 gap-2 w-full">
              <Button
                className="w-full"
                onClick={handlePrintBill}
                disabled={isPending || !orderId}
              >
                Print Bill
              </Button>
              <Button
                className="w-full"
                onClick={() => setIsPaymentDialogOpen(true)}
                disabled={isPending || !orderId}
                variant="default"
              >
                Settle Payment
              </Button>
            </div>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="w-full"
                    size="sm"
                    disabled={isPending}
                  >
                    Clear Order
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will clear all items from the
                      current order.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>No</AlertDialogCancel>
                    <AlertDialogAction onClick={onClearOrder}>Yes, Clear</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
      </CardFooter>
    </Card>
    {orderId && (
        <PaymentDialog
            isOpen={isPaymentDialogOpen}
            onOpenChange={setIsPaymentDialogOpen}
            orderId={orderId}
            tableId={tableId}
            totalAmount={total}
        />
    )}
    </>
  );
}
