'use client';

import { useState, useTransition, useEffect } from "react";
import type { Table } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { addTable, deleteTable, updateTable } from "@/lib/actions";
import {
  Table as ShadcnTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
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
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function TableManagementClient({ initialTables }: { initialTables: Table[] }) {
  const [tables, setTables] = useState(initialTables);
  const [isPending, startTransition] = useTransition();
  const [newTableName, setNewTableName] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleAddTable = async () => {
    if (!newTableName.trim()) {
      toast({ title: "Error", description: "Table name cannot be empty.", variant: "destructive" });
      return;
    }
    startTransition(async () => {
      try {
        await addTable(newTableName.trim());
        toast({ title: "Success", description: `Table "${newTableName}" added.` });
        setNewTableName("");
        setIsAddDialogOpen(false);
      } catch (error: any) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    });
  };

  const handleUpdateTable = (id: number, name: string) => {
    startTransition(async () => {
        await updateTable(id, { name });
        toast({ title: "Success", description: "Table name updated."})
    });
  }

  const handleDeleteTable = (id: number) => {
    startTransition(async () => {
        await deleteTable(id);
        toast({ title: "Success", description: "Table deleted."})
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2" /> Add Table
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Table</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Input
                placeholder="Enter table name (e.g., T10)"
                value={newTableName}
                onChange={(e) => setNewTableName(e.target.value)}
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleAddTable} disabled={isPending}>
                {isPending ? "Adding..." : "Add Table"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <ShadcnTable>
          <TableHeader>
            <TableRow>
              <TableHead>Table Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Order Value</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isClient ? initialTables.map((table) => (
              <TableRow key={table.id}>
                <TableCell>{table.name}</TableCell>
                <TableCell>{table.status}</TableCell>
                <TableCell>
                  {table.status === 'Occupied' && table.orderTotal != null ? `₹${table.orderTotal.toFixed(2)}` : '-'}
                </TableCell>
                <TableCell className="text-right">
                  <EditTableDialog table={table} onUpdate={handleUpdateTable} isPending={isPending} />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={table.status !== 'Vacant'}>
                            <Trash2 className="text-destructive"/>
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the table.
                            You can only delete vacant tables.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteTable(table.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                    </AlertDialog>
                </TableCell>
              </TableRow>
            )) : (
                initialTables.map((table) => (
                    <TableRow key={table.id}>
                        <TableCell>{table.name}</TableCell>
                        <TableCell>{table.status}</TableCell>
                        <TableCell>
                          <Skeleton className="h-5 w-20" />
                        </TableCell>
                        <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                                <Skeleton className="h-10 w-10" />
                                <Skeleton className="h-10 w-10" />
                            </div>
                        </TableCell>
                    </TableRow>
                ))
            )}
          </TableBody>
        </ShadcnTable>
      </Card>
    </div>
  );
}


function EditTableDialog({table, onUpdate, isPending}: {table: Table, onUpdate: (id: number, name: string) => void, isPending: boolean}) {
    const [name, setName] = useState(table.name);
    const [isOpen, setIsOpen] = useState(false);

    const handleSave = () => {
        onUpdate(table.id, name);
        setIsOpen(false);
    }
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon"><Pencil /></Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                <DialogTitle>Edit Table</DialogTitle>
                <DialogDescription>
                    Change the name for table {table.name}.
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Input id="name" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <DialogFooter>
                    <Button onClick={handleSave} disabled={isPending}>Save changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
