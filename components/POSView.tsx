import React, { useState, useMemo } from 'react';
import type { CartItem, Product, Transaction } from '../types';
import { TAX_RATE } from '../constants';
import { ReceiptModal } from './ReceiptModal';
import { ProductGrid } from './ProductGrid';
import { Cart } from './Cart';

interface POSViewProps {
  addTransaction: (transaction: Transaction) => void;
}

export const POSView: React.FC<POSViewProps> = ({ addTransaction }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);

  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, newQuantity: number) => {
    setCart((prevCart) => {
      if (newQuantity <= 0) {
        return prevCart.filter((item) => item.product.id !== productId);
      }
      return prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: newQuantity } : item
      );
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const { subtotal, tax, total } = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cart]);

  const handleFinalizeSale = (cashTendered: number) => {
    const change = cashTendered - total;

    const newTransaction: Transaction = {
      id: `TXN-${Date.now()}`,
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      tax,
      total,
      cashTendered: cashTendered,
      changeDue: change,
    };

    addTransaction(newTransaction);
    setLastTransaction(newTransaction);
    setShowReceipt(true);
    clearCart();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <ProductGrid onAddToCart={handleAddToCart} />
      <Cart
        cart={cart}
        updateQuantity={updateQuantity}
        clearCart={clearCart}
        handleFinalizeSale={handleFinalizeSale}
        subtotal={subtotal}
        tax={tax}
        total={total}
      />

      {lastTransaction && (
        <ReceiptModal
          isOpen={showReceipt}
          onClose={() => setShowReceipt(false)}
          transaction={lastTransaction}
        />
      )}
    </div>
  );
};
