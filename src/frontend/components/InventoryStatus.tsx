/**
 * InventoryStatus Component
 * Displays semaglutide inventory with expiration warnings and reorder alerts
 */

import { useEffect, useState } from 'react';
import { Package, AlertTriangle, AlertCircle, CheckCircle, TrendingDown } from 'lucide-react';

interface SemaglutideInventoryItem {
  id: string;
  productId: string;
  productName?: string;
  quantity: number;
  lotNumber: string;
  expirationDate: Date;
  reorderPoint: number;
  daysUntilExpiration: number;
  expirationStatus: 'good' | 'warning' | 'critical' | 'expired';
  needsReorder: boolean;
  coldChainCompliant: boolean;
}

interface InventoryStatusProps {
  productId?: string;
  showExpired?: boolean;
  compact?: boolean;
}

export default function InventoryStatus({
  productId,
  showExpired = false,
  compact = false
}: InventoryStatusProps) {
  const [inventory, setInventory] = useState<SemaglutideInventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInventory();
  }, [productId]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const url = productId
        ? `http://localhost:3000/api/inventory/semaglutide?productId=${productId}`
        : 'http://localhost:3000/api/inventory/semaglutide';

      const response = await fetch(url);
      const result = await response.json();

      if (result.status === 'success') {
        // Filter out expired if needed
        let items = result.data;
        if (!showExpired) {
          items = items.filter((item: SemaglutideInventoryItem) => item.expirationStatus !== 'expired');
        }
        setInventory(items);
      } else {
        setError(result.error || 'Failed to fetch inventory');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const getExpirationBadge = (status: string) => {
    switch (status) {
      case 'expired':
        return (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            Expired
          </span>
        );
      case 'critical':
        return (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Critical
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Warning
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Good
          </span>
        );
    }
  };

  const getTotalQuantity = () => {
    return inventory.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getLowStockCount = () => {
    return inventory.filter(item => item.needsReorder).length;
  };

  const getExpiringCount = () => {
    return inventory.filter(item => ['warning', 'critical', 'expired'].includes(item.expirationStatus)).length;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center text-red-600">
          <AlertCircle className="w-5 h-5 mr-2" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Package className="w-5 h-5 mr-2 text-blue-600" />
            Inventory Summary
          </h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{getTotalQuantity()}</p>
            <p className="text-sm text-gray-600">Total Units</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{getLowStockCount()}</p>
            <p className="text-sm text-gray-600">Low Stock</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">{getExpiringCount()}</p>
            <p className="text-sm text-gray-600">Expiring Soon</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 flex items-center">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          Semaglutide Inventory Status
        </h3>
        <button
          onClick={fetchInventory}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Units</p>
              <p className="text-2xl font-bold text-blue-700">{getTotalQuantity()}</p>
            </div>
            <Package className="w-8 h-8 text-blue-600 opacity-50" />
          </div>
        </div>
        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Stock Alerts</p>
              <p className="text-2xl font-bold text-orange-700">{getLowStockCount()}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-orange-600 opacity-50" />
          </div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Expiring Soon</p>
              <p className="text-2xl font-bold text-yellow-700">{getExpiringCount()}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-600 opacity-50" />
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Product
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Lot Number
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Expiration
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Alerts
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {inventory.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No inventory items found
                </td>
              </tr>
            ) : (
              inventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {item.productName || 'Semaglutide'}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{item.lotNumber}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 font-medium">{item.quantity}</div>
                    {item.needsReorder && (
                      <div className="text-xs text-orange-600">
                        Reorder at: {item.reorderPoint}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(item.expirationDate).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {item.daysUntilExpiration >= 0
                        ? `${item.daysUntilExpiration} days`
                        : `${Math.abs(item.daysUntilExpiration)} days ago`}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {getExpirationBadge(item.expirationStatus)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      {item.needsReorder && (
                        <span className="text-xs text-orange-600 flex items-center">
                          <TrendingDown className="w-3 h-3 mr-1" />
                          Low Stock
                        </span>
                      )}
                      {!item.coldChainCompliant && (
                        <span className="text-xs text-red-600 flex items-center">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Cold Chain Alert
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
