import { Package, DollarSign, Thermometer, Barcode } from 'lucide-react';
import { Product } from '../../types';

interface SemaglutideProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export default function SemaglutideProductCard({ product, onAddToCart }: SemaglutideProductCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow p-6 border border-gray-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{product.name}</h3>
          <p className="text-sm text-gray-600 mt-1">{product.manufacturer}</p>
        </div>
        <Package className="w-6 h-6 text-blue-600" />
      </div>

      {/* Product Details */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm">
          <Barcode className="w-4 h-4 text-gray-500 mr-2" />
          <span className="text-gray-600">NDC:</span>
          <span className="ml-2 font-mono font-semibold text-gray-900">{product.ndcCode}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-gray-500 uppercase">Dosage Form</p>
            <p className="text-sm font-medium text-gray-900">{product.dosageForm}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase">Strength</p>
            <p className="text-sm font-medium text-gray-900">{product.strength}</p>
          </div>
        </div>

        <div className="flex items-center text-sm">
          <Thermometer className="w-4 h-4 text-blue-500 mr-2" />
          <span className="text-gray-600">Storage:</span>
          <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
            product.storageRequirement === 'Refrigerated'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {product.storageRequirement}
          </span>
        </div>
      </div>

      {/* Pricing */}
      <div className="border-t border-gray-200 pt-4 mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center text-xs text-gray-500 mb-1">
              <DollarSign className="w-3 h-3 mr-1" />
              Unit Price
            </div>
            <p className="text-lg font-bold text-gray-900">
              ${product.unitPrice.toFixed(2)}
            </p>
          </div>
          <div>
            <div className="flex items-center text-xs text-gray-500 mb-1">
              <DollarSign className="w-3 h-3 mr-1" />
              Wholesale Price
            </div>
            <p className="text-lg font-bold text-blue-600">
              ${product.wholesalePrice.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Action Button */}
      {onAddToCart && (
        <button
          onClick={() => onAddToCart(product)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
        >
          Add to Order
        </button>
      )}

      {/* Status Badge */}
      {product.status === 'inactive' && (
        <div className="mt-3 text-center">
          <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
            Currently Unavailable
          </span>
        </div>
      )}
    </div>
  );
}
