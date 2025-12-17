'use client';
import type { MenuItem as MenuItemType } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type MenuItemProps = {
  item: MenuItemType;
  onAddToOrder: (item: MenuItemType) => void;
};

const VegNonVegIndicator = ({ foodType }: { foodType: 'veg' | 'non-veg' }) => {
    const color = foodType === 'veg' ? 'border-green-500' : 'border-red-500';
    const bgColor = foodType === 'veg' ? 'bg-green-500' : 'bg-red-500';
    return (
        <div className={`w-4 h-4 border ${color} flex items-center justify-center`}>
            <div className={`w-2 h-2 rounded-full ${bgColor}`}></div>
        </div>
    );
};


export function MenuItem({ item, onAddToOrder }: MenuItemProps) {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="text-base flex items-center justify-between">
            <span>{item.name}</span>
            <VegNonVegIndicator foodType={item.foodType} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-semibold">₹{item.price.toFixed(2)}</p>
        <p className="text-sm text-muted-foreground">{item.category}</p>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full transition-transform duration-150 ease-in-out hover:scale-105 active:scale-95 bg-green-200 text-secondary-foreground hover:bg-green-300 hover:text-secondary-foreground"
          variant="secondary"
          onClick={() => onAddToOrder(item)}
        >
          Add to Order
        </Button>
      </CardFooter>
    </Card>
  );
}
