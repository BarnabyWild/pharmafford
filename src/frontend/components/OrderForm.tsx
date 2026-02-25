import React, { useState, useEffect } from 'react';
import { Product } from '../../types';

export interface LineItemInput {
  productId: string;
  productName: string;
  quantity: number;
  lotNumber: string;
  expirationDate: string;
  unitPrice: number;
}

interface OrderFormProps {
  onAddItem: (item: LineItemInput) => void;
  availableProducts: Product[];
}

const OrderForm: React.FC<OrderFormProps> = ({ onAddItem, availableProducts }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [lotNumber, setLotNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (searchTerm.length > 0) {
      const filtered = availableProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.ndcCode.includes(searchTerm)
      );
      setFilteredProducts(filtered);
      setShowDropdown(true);
    } else {
      setFilteredProducts([]);
      setShowDropdown(false);
    }
  }, [searchTerm, availableProducts]);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setSearchTerm(product.name);
    setShowDropdown(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    onAddItem({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity,
      lotNumber,
      expirationDate,
      unitPrice: selectedProduct.unitPrice,
    });

    setSelectedProduct(null);
    setSearchTerm('');
    setQuantity(1);
    setLotNumber('');
    setExpirationDate('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow">
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search Product
        </label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name or NDC code"
          className="w-full border border-gray-300 rounded-md px-3 py-2"
          required
        />
        {showDropdown && filteredProducts.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => handleSelectProduct(product)}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
              >
                <div className="font-medium">{product.name}</div>
                <div className="text-sm text-gray-600">
                  NDC: {product.ndcCode} | ${product.unitPrice.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value))}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lot Number
          </label>
          <input
            type="text"
            value={lotNumber}
            onChange={(e) => setLotNumber(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Expiration Date
        </label>
        <input
          type="date"
          value={expirationDate}
          onChange={(e) => setExpirationDate(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2"
          required
        />
      </div>

      <button
        type="submit"
        disabled={!selectedProduct}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Add Line Item
      </button>
    </form>
  );
};

export default OrderForm;
