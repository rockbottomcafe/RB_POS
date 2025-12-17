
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
import { finalizeBill, markAsBilled, modifyOrder } from '@/lib/actions';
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
import type { TableStatus } from '@/lib/types';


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


const OrderTimer = ({ occupiedAt }: { occupiedAt: string | null }) => {
  const [duration, setDuration] = useState('00:00');

  useEffect(() => {
    if (!occupiedAt) {
        setDuration('00:00');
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
  onClearOrder: () => void;
  tableId: number;
  tableStatus: TableStatus;
  tableOccupiedAt: string | null;
  orderId?: number;
  discount: number;
  onDiscountChange: (discount: number) => void;
};

export function OrderSidebar({
  orderItems,
  onUpdateQuantity,
  onClearOrder,
  tableId,
  tableStatus,
  tableOccupiedAt,
  orderId,
  discount,
  onDiscountChange,
}: OrderSidebarProps) {
  const [isPending, startTransition] = useTransition();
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

  const handleFinalizeBill = () => {
    if (!orderId) return;
    startTransition(async () => {
      await finalizeBill(orderId, tableId);
      toast({
        title: 'Success',
        description: 'Bill finalized and table is now vacant.',
      });
      router.push('/floor-plan');
    });
  };

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-headline">Current Order</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[35vh] pr-4">
          {orderItems.length === 0 ? (
            <p className="text-muted-foreground">No items in order.</p>
          ) : (
            <div className="space-y-4">
              {orderItems.map((item) => (
                <div key={item.id} className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      ₹{item.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    >
                      -
                    </Button>
                    <span>{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <Separator className="my-4" />
        <div className="space-y-2">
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
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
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
            onClick={handleFinalizeBill}
            disabled={isPending || !orderId}
            variant="default"
          >
            Finalize & Pay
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
      </CardFooter>
    </Card>
  );
}
