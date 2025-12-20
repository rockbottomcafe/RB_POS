
'use client';
import { useState, useMemo } from 'react';
import type { OrderHistoryItem } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit, Printer, Trash2 } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import { deleteOrder } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"

export function HistoryClient({ initialOrders }: { initialOrders: OrderHistoryItem[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  const filteredOrders = useMemo(() => {
    return initialOrders.filter(
      (order) =>
        order.id.toString().includes(searchTerm) ||
        order.tableName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.payment_method && order.payment_method.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [initialOrders, searchTerm]);

  const handleDelete = async (orderId: number) => {
    try {
      await deleteOrder(orderId);
      toast({
        title: 'Success',
        description: `Order #${orderId} has been deleted.`,
      });
      router.refresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete the order.',
        variant: 'destructive',
      });
    }
  };
  
  const handleReprint = (orderId: number) => {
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
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 2000);
      };
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'cancelled':
        return 'destructive';
      case 'billed':
          return 'secondary';
      default:
        return 'outline';
    }
  };

  const formatPaymentMethod = (method: string | null) => {
    if (!method) return 'N/A';
    if (method.includes(',')) {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <Badge variant="outline">Split</Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{method.replace(/,/g, '\n')}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }
    return <Badge variant="outline">{method.split(':')[0]}</Badge>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <Input
          placeholder="Search by Order ID, Table, or Payment Method..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Table</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>#{order.id}</TableCell>
                <TableCell>{order.tableName}</TableCell>
                <TableCell>₹{order.total.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                </TableCell>
                 <TableCell>
                    {formatPaymentMethod(order.payment_method)}
                </TableCell>
                <TableCell>{new Date(order.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleReprint(order.id)}>
                    <Printer className="h-4 w-4" />
                  </Button>
                  <Button asChild variant="ghost" size="icon" disabled={order.status === 'paid'}>
                    <Link href={`/pos/${order.table_id}`}>
                      <Edit className="h-4 w-4" />
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete order #{order.id}.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(order.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
