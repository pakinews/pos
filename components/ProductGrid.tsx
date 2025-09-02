import React, { useState, useMemo } from 'react';
import type { Product } from '../types';
import { STATIONERY_PRODUCTS } from '../constants';
import { PlusIcon, SearchIcon } from './icons/Icons';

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

interface ProductGridProps {
  onAddToCart: (product: Product) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ onAddToCart }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    if (!searchQuery) {
      return STATIONERY_PRODUCTS;
    }
    return STATIONERY_PRODUCTS.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  return (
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
          <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>
    </div>
  );
};
