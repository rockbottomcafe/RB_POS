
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
        <div className={`w-3 h-3 border ${color} flex items-center justify-center`}>
            <div className={`w-1.5 h-1.5 rounded-full ${bgColor}`}></div>
        </div>
    );
};


export function MenuItem({ item, onAddToOrder }: MenuItemProps) {
  return (
    <Card className="flex flex-col justify-between shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="p-2">
        <CardTitle className="text-sm font-medium flex items-start justify-between">
            <span className="flex-1 mr-1">{item.name}</span>
            <VegNonVegIndicator foodType={item.foodType} />
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2">
        <p className="text-md font-bold">₹{item.price.toFixed(2)}</p>
        <p className="text-xs text-muted-foreground">{item.category}</p>
      </CardContent>
      <CardFooter className="p-2">
        <Button
          className="w-full transition-transform duration-150 ease-in-out hover:scale-105 active:scale-95 bg-green-200 text-secondary-foreground hover:bg-green-300 hover:text-secondary-foreground text-xs"
          variant="secondary"
          size="sm"
          onClick={() => onAddToOrder(item)}
        >
          Add
        </Button>
      </CardFooter>
    </Card>
  );
}
