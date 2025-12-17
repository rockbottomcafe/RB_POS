'use client';
import { useState, useTransition } from 'react';
import type { MenuItem } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MenuTable } from './MenuTable';
import { bulkUploadMenu } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { MenuItemDialog } from './MenuItemDialog';
import { PlusCircle } from 'lucide-react';

export function MenuManagementClient({ initialMenuItems }: { initialMenuItems: MenuItem[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const filteredMenuItems = initialMenuItems.filter(
    item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target?.result;
      if (buffer) {
        startTransition(async () => {
          const result = await bulkUploadMenu(buffer as ArrayBuffer);
          if (result.success) {
            toast({ title: "Upload Successful", description: result.message });
            router.refresh();
          } else {
            toast({ title: "Upload Failed", description: result.message, variant: "destructive" });
          }
        });
      }
    };
    reader.readAsArrayBuffer(file);
    // Reset file input
    event.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <Input
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex gap-2">
            <Button asChild variant="outline">
                <label htmlFor="file-upload">
                    Bulk Upload (Excel)
                </label>
            </Button>
            <input id="file-upload" type="file" className="hidden" onChange={handleFileUpload} accept=".xlsx, .xls" disabled={isPending} />
            <MenuItemDialog>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </MenuItemDialog>
        </div>
      </div>
      {isPending && <p>Processing upload...</p>}
      <MenuTable menuItems={filteredMenuItems} />
    </div>
  );
}
