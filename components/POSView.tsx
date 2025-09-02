import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { CartItem, Product, Transaction } from '../types';
import { STATIONERY_PRODUCTS, TAX_RATE } from '../constants';
import { ReceiptModal } from './ReceiptModal';
import { PlusIcon, MinusIcon, TrashIcon, XCircleIcon, ShoppingCartIcon, SearchIcon, CashIcon } from './icons/Icons';

interface POSViewProps {
  addTransaction: (transaction: Transaction) => void;
}

const ProductCard: React.FC<{ product: Product; onAddToCart: (product: Product) => void; }> = ({ product, onAddToCart }) => (
  <button
    className="bg-slate-800 rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-200 text-left p-3 border border-slate-700 hover:border-blue-500 hover:ring-1 hover:ring-blue-500 flex flex-col justify-between"
    onClick={() => onAddToCart(product)}
    aria-label={`Add ${product.name} to cart`}
  >
    <h3 className="font-semibold text-slate-200 text-sm mb-2 flex-grow">{product.name}</h3>
    <div className="flex justify-between items-center">
      <p className="text-blue-400 font-bold text-base">Rs. {product.price.toFixed(2)}</p>
      <div className="w-8 h-8 bg-slate-700 text-blue-400 rounded-full flex items-center justify-center">
        <PlusIcon className="w-5 h-5" />
      </div>
    </div>
  </button>
);


export const POSView: React.FC<POSViewProps> = ({ addTransaction }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [cashTendered, setCashTendered] = useState('');
  const cashInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCheckingOut && cashInputRef.current) {
      cashInputRef.current.focus();
    }
  }, [isCheckingOut]);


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
    setIsCheckingOut(false);
    setCashTendered('');
  };

  const { subtotal, tax, total } = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cart]);

  const handleFinalizeSale = () => {
    const cash = parseFloat(cashTendered) || 0;
    if (cash < total) {
      alert("Cash tendered must be greater than or equal to the total amount.");
      return;
    }
    const change = cash - total;

    const newTransaction: Transaction = {
      id: `TXN-${Date.now()}`,
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      tax,
      total,
      cashTendered: cash,
      changeDue: change,
    };

    addTransaction(newTransaction);
    setLastTransaction(newTransaction);
    setShowReceipt(true);
    clearCart();
  };

  const filteredProducts = useMemo(() => {
    return STATIONERY_PRODUCTS.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);
  
  const cash = parseFloat(cashTendered) || 0;
  const changeDue = cash - total;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Product Grid */}
      <div className="lg:col-span-2">
        <div className="mb-4 relative">
          <input
            type="text"
            placeholder="Search for products by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            aria-label="Search products"
          />
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </div>

      {/* Cart */}
      <div className="lg:col-span-1 bg-slate-800 rounded-xl shadow-lg p-6 flex flex-col h-fit sticky top-24">
        <h2 className="text-2xl font-bold text-slate-100 border-b border-slate-700 pb-4 mb-4 flex items-center gap-2">
          <ShoppingCartIcon className="w-7 h-7"/>
          Current Sale
        </h2>
        <div className="flex-grow space-y-3 overflow-y-auto max-h-[40vh] pr-2">
          {cart.length === 0 ? (
            <p className="text-slate-400 text-center py-10">Your cart is empty.</p>
          ) : (
            cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center space-x-3">
                <div className="flex-grow">
                  <p className="font-semibold text-slate-200 text-sm">{product.name}</p>
                  <p className="text-slate-400 text-xs">Rs. {product.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center space-x-1">
                  <button onClick={() => updateQuantity(product.id, quantity - 1)} className="p-1 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"><MinusIcon className="w-3 h-3"/></button>
                  <span className="w-8 text-center font-semibold">{quantity}</span>
                   <button onClick={() => updateQuantity(product.id, quantity + 1)} className="p-1 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"><PlusIcon className="w-3 h-3"/></button>
                </div>
                <p className="font-bold w-20 text-right">Rs. {(product.price * quantity).toFixed(2)}</p>
                <button onClick={() => updateQuantity(product.id, 0)} className="text-red-400 hover:text-red-300 p-1" aria-label={`Remove ${product.name}`}>
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
        {cart.length > 0 && (
          <>
            <div className="border-t border-slate-700 mt-4 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal:</span>
                <span className="font-semibold">Rs. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">GST ({(TAX_RATE * 100).toFixed(0)}%):</span>
                <span className="font-semibold">Rs. {tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-slate-700 pt-2 mt-2">
                <span className="text-slate-100">Total:</span>
                <span className="text-blue-400">Rs. {total.toFixed(2)}</span>
              </div>
            </div>
            {!isCheckingOut ? (
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                        onClick={() => setIsCheckingOut(true)}
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                    >
                       <CashIcon className="w-5 h-5"/>
                        Charge
                    </button>
                    <button
                        onClick={clearCart}
                        className="w-full bg-red-500/20 text-red-400 font-bold py-3 rounded-lg hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2"
                    >
                        <XCircleIcon className="w-5 h-5"/>
                        Clear
                    </button>
                </div>
            ) : (
                <div className="mt-4 pt-4 border-t border-slate-700 space-y-4">
                    <div>
                        <label htmlFor="cash-tendered" className="block text-sm font-medium text-slate-300">Cash Tendered (Rs.)</label>
                        <input
                            ref={cashInputRef}
                            type="text"
                            inputMode="decimal"
                            id="cash-tendered"
                            placeholder="e.g. 5000"
                            value={cashTendered}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (/^\d*\.?\d{0,2}$/.test(value)) {
                                    setCashTendered(value);
                                }
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleFinalizeSale()}
                            className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-lg text-white placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                     <div className="flex justify-between text-base">
                        <span className="text-slate-400">Change Due:</span>
                        <span className="font-bold text-green-400">Rs. {changeDue > 0 ? changeDue.toFixed(2) : '0.00'}</span>
                    </div>
                     <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={handleFinalizeSale}
                            disabled={cash < total}
                            className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition-colors disabled:bg-slate-500 disabled:text-slate-400 disabled:cursor-not-allowed"
                        >
                            Finalize Sale
                        </button>
                        <button
                            onClick={() => setIsCheckingOut(false)}
                            className="w-full bg-slate-600 text-slate-200 font-bold py-3 rounded-lg hover:bg-slate-500 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
          </>
        )}
      </div>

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