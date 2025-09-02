import React from 'react';
import type { Transaction } from '../types';
import { BookOpenIcon, PrinterIcon, XMarkIcon } from './icons/Icons';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, transaction }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    // Temporarily hide buttons for printing
    const printButton = document.getElementById('print-button');
    const closeButton = document.getElementById('close-button');
    if(printButton) printButton.style.display = 'none';
    if(closeButton) closeButton.style.display = 'none';
    
    window.print();

    // Show buttons again after printing
    if(printButton) printButton.style.display = 'flex';
    if(closeButton) closeButton.style.display = 'flex';
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-GB');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-sm transform transition-all">
        <div id="print-section" className="p-6 text-slate-300">
          <div className="text-center mb-6">
            <BookOpenIcon className="w-12 h-12 mx-auto text-slate-400" />
            <h2 className="text-xl font-bold mt-2 text-slate-100">Pak Stationery & Books</h2>
            <p className="text-xs text-slate-400">Shop #123, Urdu Bazaar, Karachi</p>
            <p className="text-xs text-slate-400">Sale Receipt</p>
          </div>
          <div className="text-xs text-slate-400 mb-4">
            <p><strong>Transaction ID:</strong> {transaction.id}</p>
            <p><strong>Date:</strong> {formatDate(transaction.date)}</p>
          </div>
          <table className="w-full text-xs mb-4">
            <thead>
              <tr className="border-b-2 border-dashed border-slate-600">
                <th className="text-left font-semibold pb-1">ITEM</th>
                <th className="text-center font-semibold pb-1">QTY</th>
                <th className="text-right font-semibold pb-1">PRICE</th>
                <th className="text-right font-semibold pb-1">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {transaction.items.map(({ product, quantity }) => (
                <tr key={product.id} className="border-b border-dashed border-slate-700">
                  <td className="py-1">{product.name}</td>
                  <td className="text-center py-1">{quantity}</td>
                  <td className="text-right py-1">{product.price.toFixed(2)}</td>
                  <td className="text-right py-1">{(product.price * quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-xs space-y-1">
             <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rs. {transaction.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST:</span>
                <span>Rs. {transaction.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm border-t-2 border-dashed border-slate-600 pt-2 mt-2">
                <span className="text-slate-100">TOTAL:</span>
                <span className="text-slate-100">Rs. {transaction.total.toFixed(2)}</span>
              </div>
               <div className="flex justify-between pt-2">
                <span>Cash Tendered:</span>
                <span>Rs. {transaction.cashTendered.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Change Due:</span>
                <span>Rs. {transaction.changeDue.toFixed(2)}</span>
              </div>
          </div>
          <div className="text-center text-xs mt-6 text-slate-400">
            <p>Thank you for your purchase!</p>
          </div>
        </div>
        <div className="p-4 bg-slate-700/50 grid grid-cols-2 gap-3 rounded-b-lg">
          <button
            id="print-button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white font-bold py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            <PrinterIcon className="w-5 h-5" />
            Print Bill
          </button>
          <button
            id="close-button"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full bg-slate-600 text-slate-200 font-bold py-2 rounded-md hover:bg-slate-500 transition-colors"
          >
             <XMarkIcon className="w-5 h-5"/>
             Close
          </button>
        </div>
      </div>
    </div>
  );
};