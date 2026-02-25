/**
 * InventoryAlerts - Summary component displaying counts of inventory alerts
 */

import { useEffect, useState } from 'react';
import { InventoryItem, APIResponse } from '../../types';

export default function InventoryAlerts() {
  const [lowStockCount, setLowStockCount] = useState<number>(0);
  const [expiringCount, setExpiringCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAlertCounts();
  }, []);

  const fetchAlertCounts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch low stock alerts
      const lowStockRes = await fetch('/api/inventory/alerts/low-stock');
      const lowStockData: APIResponse<InventoryItem[]> = await lowStockRes.json();

      // Fetch expiring inventory (within 90 days)
      const expiringRes = await fetch('/api/inventory/alerts/expiring?daysUntilExpiration=90');
      const expiringData: APIResponse<InventoryItem[]> = await expiringRes.json();

      if (lowStockData.status === 'success' && lowStockData.data) {
        setLowStockCount(lowStockData.data.length);
      }

      if (expiringData.status === 'success' && expiringData.data) {
        setExpiringCount(expiringData.data.length);
      }
    } catch (err) {
      setError('Failed to load inventory alerts');
      console.error('Error fetching inventory alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-100 p-4 rounded-lg animate-pulse h-20"></div>
        <div className="bg-gray-100 p-4 rounded-lg animate-pulse h-20"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-red-900 p-4 rounded-lg mb-6">
        {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      {/* Low Stock Alert */}
      <div className="bg-red-100 text-red-900 p-4 rounded-lg border border-red-300">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium">Low Stock Items</h3>
            <p className="text-2xl font-bold mt-1">{lowStockCount}</p>
          </div>
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <p className="text-xs mt-2">Items below reorder point</p>
      </div>

      {/* Expiring Soon Alert */}
      <div className="bg-yellow-100 text-yellow-900 p-4 rounded-lg border border-yellow-300">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium">Expiring Soon</h3>
            <p className="text-2xl font-bold mt-1">{expiringCount}</p>
          </div>
          <svg
            className="w-8 h-8 text-yellow-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-xs mt-2">Items expiring within 90 days</p>
      </div>
    </div>
  );
}
