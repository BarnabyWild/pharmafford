/**
 * Inventory - Inventory tracking and alerts page
 */

import { useEffect, useState } from 'react';
import { InventoryItem, Product, APIResponse } from '../../types';
import InventoryAlerts from '../components/InventoryAlerts';

type InventoryDisplay = InventoryItem & {
  productName: string;
  status: 'Normal' | 'LowStock' | 'ExpiringSoon';
};

type FilterMode = 'all' | 'lowStock' | 'expiring';

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryDisplay[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<InventoryDisplay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [filterMode, inventory]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch products and inventory in parallel
      const [productsRes, inventoryRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/inventory'),
      ]);

      const productsData: APIResponse<Product[]> = await productsRes.json();
      const inventoryData: APIResponse<InventoryItem[]> = await inventoryRes.json();

      if (productsData.status === 'error' || inventoryData.status === 'error') {
        throw new Error(productsData.error || inventoryData.error || 'Failed to fetch data');
      }

      // Create product map for quick lookup
      const productMap = new Map<string, Product>();
      if (productsData.data) {
        productsData.data.forEach((product) => {
          productMap.set(product.id, product);
        });
      }

      // Join inventory with products and calculate status
      if (inventoryData.data) {
        const inventoryWithDetails: InventoryDisplay[] = inventoryData.data.map((item) => {
          const product = productMap.get(item.productId);
          const status = calculateStatus(item);

          return {
            ...item,
            productName: product?.name || 'Unknown Product',
            status,
          };
        });

        setInventory(inventoryWithDetails);
        setFilteredInventory(inventoryWithDetails);
      }
    } catch (err) {
      setError('Failed to load inventory data');
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStatus = (item: InventoryItem): 'Normal' | 'LowStock' | 'ExpiringSoon' => {
    const isLowStock = item.quantity < item.reorderPoint;

    // Check if expiring within 90 days
    const today = new Date();
    const expirationDate = new Date(item.expirationDate);
    const daysUntilExpiration = Math.floor(
      (expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    const isExpiringSoon = daysUntilExpiration <= 90 && daysUntilExpiration >= 0;

    // Priority: LowStock takes precedence over ExpiringSoon
    if (isLowStock) return 'LowStock';
    if (isExpiringSoon) return 'ExpiringSoon';
    return 'Normal';
  };

  const applyFilter = async () => {
    if (filterMode === 'all') {
      setFilteredInventory(inventory);
      return;
    }

    if (filterMode === 'lowStock') {
      // Filter locally for low stock items
      const lowStock = inventory.filter((item) => item.quantity < item.reorderPoint);
      setFilteredInventory(lowStock);
    } else if (filterMode === 'expiring') {
      // Filter locally for expiring items (within 90 days)
      const today = new Date();
      const expiring = inventory.filter((item) => {
        const expirationDate = new Date(item.expirationDate);
        const daysUntilExpiration = Math.floor(
          (expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        return daysUntilExpiration <= 90 && daysUntilExpiration >= 0;
      });
      setFilteredInventory(expiring);
    }
  };

  const formatDate = (date: Date | string): string => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: 'Normal' | 'LowStock' | 'ExpiringSoon') => {
    const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium';

    switch (status) {
      case 'LowStock':
        return (
          <span className={`${baseClasses} bg-red-100 text-red-900 border border-red-300`}>
            Low Stock
          </span>
        );
      case 'ExpiringSoon':
        return (
          <span className={`${baseClasses} bg-yellow-100 text-yellow-900 border border-yellow-300`}>
            Expiring Soon
          </span>
        );
      case 'Normal':
        return (
          <span className={`${baseClasses} bg-green-100 text-green-900 border border-green-300`}>
            Normal
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Inventory</h1>
        <div className="bg-gray-100 rounded-lg p-8 animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-full"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Inventory</h1>
        <div className="bg-red-100 text-red-900 p-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Inventory</h1>

      {/* Alert Summary */}
      <InventoryAlerts />

      {/* Filter Buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilterMode('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filterMode === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Items
        </button>
        <button
          onClick={() => setFilterMode('lowStock')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filterMode === 'lowStock'
              ? 'bg-red-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Show Low Stock
        </button>
        <button
          onClick={() => setFilterMode('expiring')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filterMode === 'expiring'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Show Expiring
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lot Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiration Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reorder Point
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No inventory items found
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.productName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.lotNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(item.expirationDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.reorderPoint}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {getStatusBadge(item.status)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      <div className="mt-4 text-sm text-gray-600">
        Showing {filteredInventory.length} of {inventory.length} items
      </div>
    </div>
  );
}
