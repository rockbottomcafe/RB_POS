'use client';
import type { Order, OrderItem, Table } from "@/lib/types";
import { useEffect, useState, useCallback } from "react";
import { Logo } from "./Logo";

const formatDuration = (seconds: number | null) => {
    if (seconds === null || seconds === undefined) return 'N/A';
    if (seconds < 0) seconds = 0;
    const m = Math.round(seconds / 60);
    return `${m} min`;
};

export function PrintReceipt({ order, items, table }: { order: Order; items: OrderItem[]; table: Table }) {
    const [logoLoaded, setLogoLoaded] = useState(false);
    const [footerText, setFooterText] = useState<string | null>(null);

    useEffect(() => {
        const savedFooterText = localStorage.getItem('cafe-invoice-footer');
        setFooterText(savedFooterText || 'Thank you for your visit!');
    }, []);

    const handlePrint = useCallback(() => {
        // Delay print slightly to ensure all content (especially images) is rendered
        const timer = setTimeout(() => {
            window.print();
        }, 150); // A small delay can help
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
      if (logoLoaded && footerText !== null) {
        handlePrint();
      }
    }, [logoLoaded, footerText, handlePrint]);

    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const discount = order.discount || 0;

    return (
        <div style={{ width: '80mm', fontFamily: 'monospace', color: 'black', padding: '10px' }}>
            <div className="space-y-2 mb-4">
                <Logo onLogoLoad={() => setLogoLoaded(true)} />
                <div className="text-center">
                    <p>Order #{order.id} | Table: {table.name}</p>
                    <p>{new Date(order.created_at).toLocaleString()}</p>
                </div>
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
                            <td className="text-right">₹{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <hr className="border-dashed border-black"/>

            <div className="my-2 text-sm">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                    <div className="flex justify-between">
                        <span>Discount:</span>
                        <span>-₹{discount.toFixed(2)}</span>
                    </div>
                )}
                 <hr className="border-dashed border-black my-1"/>
                <div className="flex justify-between font-bold text-base">
                    <span>TOTAL:</span>
                    <span>₹{order.total.toFixed(2)}</span>
                </div>
                 <hr className="border-dashed border-black my-1"/>
                <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{formatDuration(order.duration_seconds)}</span>
                </div>
            </div>

            <hr className="border-dashed border-black"/>

            {footerText && (
                <div className="text-center mt-4 text-xs whitespace-pre-wrap">
                    <p>{footerText}</p>
                </div>
            )}
        </div>
    );
}
