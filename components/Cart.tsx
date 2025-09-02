import React, { useState, useRef, useEffect } from 'react';
import type { CartItem } from '../types';
import { TAX_RATE } from '../constants';
import { PlusIcon, MinusIcon, TrashIcon, XCircleIcon, ShoppingCartIcon, CashIcon } from './icons/Icons';

interface CartProps {
  cart: CartItem[];
  updateQuantity: (productId: number, newQuantity: number) => void;
  clearCart: () => void;
  handleFinalizeSale: (cashTendered: number) => void;
  subtotal: number;
  tax: number;
  total: number;
}

export const Cart: React.FC<CartProps> = ({ cart, updateQuantity, clearCart, handleFinalizeSale: finalize, subtotal, tax, total }) => {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [cashTendered, setCashTendered] = useState('');
  const cashInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCheckingOut && cashInputRef.current) {
      cashInputRef.current.focus();
    }
  }, [isCheckingOut]);

  // Reset checkout state when cart is cleared from parent
  useEffect(() => {
    if (cart.length === 0) {
      setIsCheckingOut(false);
      setCashTendered('');
    }
  }, [cart]);

  const handleFinalize = () => {
    const cash = parseFloat(cashTendered) || 0;
    if (cash < total) {
      alert("Cash tendered must be greater than or equal to the total amount.");
      return;
    }
    finalize(cash);
  };

  const cash = parseFloat(cashTendered) || 0;
  const changeDue = cash > total ? cash - total : 0;

  return (
    <div className="lg:col-span-1 bg-slate-800 rounded-xl shadow-lg p-6 flex flex-col h-fit sticky top-24">
      <h2 className="text-2xl font-bold text-slate-100 border-b border-slate-700 pb-4 mb-4 flex items-center gap-2">
        <ShoppingCartIcon className="w-7 h-7" />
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
                <button onClick={() => updateQuantity(product.id, quantity - 1)} className="p-1 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"><MinusIcon className="w-3 h-3" /></button>
                <span className="w-8 text-center font-semibold">{quantity}</span>
                <button onClick={() => updateQuantity(product.id, quantity + 1)} className="p-1 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"><PlusIcon className="w-3 h-3" /></button>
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
                <CashIcon className="w-5 h-5" />
                Charge
              </button>
              <button
                onClick={clearCart}
                className="w-full bg-red-500/20 text-red-400 font-bold py-3 rounded-lg hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2"
              >
                <XCircleIcon className="w-5 h-5" />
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
                  onKeyDown={(e) => e.key === 'Enter' && handleFinalize()}
                  className="mt-1 block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-lg text-white placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-between text-base">
                <span className="text-slate-400">Change Due:</span>
                <span className="font-bold text-green-400">Rs. {changeDue.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleFinalize}
                  disabled={cash < total || total === 0}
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
  );
};
