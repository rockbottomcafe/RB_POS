'use client';
import type { Order, OrderItem, Table } from "@/lib/types";
import { useEffect } from "react";

const Logo = () => (
    <div className="flex flex-col items-center justify-center text-center">
        <div className="p-2 rounded-md bg-black text-white">
             <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-webhook"><path d="M18 16.98h-5.45a1.55 1.55 0 0 1-1.5-1.6V9.62a1.55 1.55 0 0 1 1.5-1.6h5.45"/><path d="M18 17a2 2 0 1 1 0-4h-4.45a.55.55 0 0 0-.5.6v5.83c0 .32.23.58.5.6H18a2 2 0 0 0 2-2.3V17Z"/><path d="M11.55 15.33 6.6 20.28a1.55 1.55 0 0 1-2.2 0l-.88-.88a1.55 1.55 0 0 1 0-2.2l4.95-4.95"/><path d="M6.6 8.45 11.55 3.5a1.55 1.55 0 0 1 2.2 0l.88.88a1.55 1.55 0 0 1 0 2.2l-4.95 4.95"/></svg>
        </div>
        <h1 className="text-xl font-bold text-black mt-2">Cafe Rock Bottom</h1>
    </div>
);


export function PrintReceipt({ order, items, table }: { order: Order; items: OrderItem[]; table: Table }) {
    
    useEffect(() => {
        // Automatically trigger print dialog
        window.print();
    }, []);

    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

    return (
        <div style={{ width: '80mm', fontFamily: 'monospace', color: 'black', padding: '10px' }}>
            <div className="text-center space-y-2 mb-4">
                <Logo />
                <p>Order #{order.id} | Table: {table.name}</p>
                <p>{new Date(order.created_at).toLocaleString()}</p>
            </div>
            
            <hr className="border-dashed border-black"/>

            <table className="w-full my-2 text-sm">
                <thead>
                    <tr>
                        <th className="text-left">Item</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Price</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(item => (
                        <tr key={item.id}>
                            <td className="text-left">{item.name}</td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-right">${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <hr className="border-dashed border-black"/>

            <div className="my-2 text-sm">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>${order.tax_amount.toFixed(2)}</span>
                </div>
                 <hr className="border-dashed border-black my-1"/>
                <div className="flex justify-between font-bold text-base">
                    <span>TOTAL:</span>
                    <span>${order.total.toFixed(2)}</span>
                </div>
            </div>

            <hr className="border-dashed border-black"/>

            <div className="text-center mt-4 text-xs">
                <p>Thank you for your visit!</p>
            </div>
        </div>
    );
}
