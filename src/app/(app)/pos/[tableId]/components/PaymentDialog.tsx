
'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useMemo, useTransition, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { finalizeBill } from '@/lib/actions';
import { useRouter } from 'next/navigation';

export type Payment = {
  method: 'Cash' | 'Card' | 'UPI';
  amount: number;
};

type PaymentDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: number;
  tableId: number;
  totalAmount: number;
};

export function PaymentDialog({ isOpen, onOpenChange, orderId, tableId, totalAmount }: PaymentDialogProps) {
  const [payments, setPayments] = useState<{ [key: string]: number }>({
    Cash: 0,
    Card: 0,
    UPI: 0,
  });
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    // When dialog opens, reset payments but default cash to the total amount
    if (isOpen) {
      setPayments({
        Cash: totalAmount,
        Card: 0,
        UPI: 0,
      });
    }
  }, [isOpen, totalAmount]);
  
  const paidAmount = useMemo(() => {
    return Object.values(payments).reduce((acc, amount) => acc + (amount || 0), 0);
  }, [payments]);

  const balance = useMemo(() => {
    return paidAmount - totalAmount;
  }, [totalAmount, paidAmount]);

  const handlePaymentChange = (method: string, value: string) => {
    const amount = parseFloat(value) || 0;
    setPayments(prev => ({ ...prev, [method]: amount }));
  };

  const handleFinalize = () => {
    // Check if the paid amount is less than the total amount
    if (balance < -0.01) { // Allow for small float inaccuracies
      toast({
        title: 'Error',
        description: 'The paid amount is less than the total bill.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      const paymentData = Object.entries(payments)
        .filter(([, amount]) => amount > 0)
        .map(([method, amount]) => ({ method, amount }));
        
      try {
        await finalizeBill(orderId, tableId, paymentData);
        toast({
          title: 'Success',
          description: 'Bill finalized and table is now vacant.',
        });
        onOpenChange(false);
        router.push('/floor-plan');
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to finalize bill.',
          variant: 'destructive',
        });
      }
    });
  };

  const isFinalizeDisabled = isPending || balance < -0.01;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Settle Payment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="text-center">
            <p className="text-muted-foreground">Total Amount Due</p>
            <p className="text-4xl font-bold">₹{totalAmount.toFixed(2)}</p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="cash-payment">Cash Payment</Label>
            <Input
              id="cash-payment"
              type="number"
              value={payments.Cash || ''}
              onChange={e => handlePaymentChange('Cash', e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="card-payment">Card Payment</Label>
            <Input
              id="card-payment"
              type="number"
              value={payments.Card || ''}
              onChange={e => handlePaymentChange('Card', e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="upi-payment">UPI Payment</Label>
            <Input
              id="upi-payment"
              type="number"
              value={payments.UPI || ''}
              onChange={e => handlePaymentChange('UPI', e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2 pt-4">
             <div className="flex justify-between font-medium">
                <span>Total Paid:</span>
                <span>₹{paidAmount.toFixed(2)}</span>
            </div>
             {balance < -0.01 ? (
                <div className="flex justify-between font-bold text-lg text-red-600">
                    <span>Remaining:</span>
                    <span>₹{(-balance).toFixed(2)}</span>
                </div>
             ) : (
                <div className="flex justify-between font-bold text-lg text-green-600">
                    <span>Change:</span>
                    <span>₹{balance.toFixed(2)}</span>
                </div>
             )}
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleFinalize} disabled={isFinalizeDisabled}>
            {isPending ? 'Finalizing...' : 'Finalize Payment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
