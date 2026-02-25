import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import RevenueChart from '../components/RevenueChart';
import TopCustomersTable from '../components/TopCustomersTable';
import { DashboardMetrics, APIResponse } from '../../types';

interface DashboardData {
  totalRevenueMTD: number;
  totalRevenueYTD: number;
  pendingApprovals: number;
  inventoryAlerts: number;
  revenueByMonth: Array<{ month: string; revenue: number }>;
  topCustomers: Array<{ id: string; name: string; revenue: number }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    totalRevenueMTD: 0,
    totalRevenueYTD: 0,
    pendingApprovals: 0,
    inventoryAlerts: 0,
    revenueByMonth: [],
    topCustomers: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all three endpoints in parallel
        const [metricsRes, revenueRes, customersRes] = await Promise.all([
          fetch('/api/dashboard/metrics'),
          fetch('/api/dashboard/revenue-by-month'),
          fetch('/api/dashboard/top-customers'),
        ]);

        const metricsData: APIResponse<DashboardMetrics> = await metricsRes.json();
        const revenueData: APIResponse<Array<{ month: string; revenue: number }>> = await revenueRes.json();
        const customersData: APIResponse<Array<{ id: string; name: string; revenue: number }>> = await customersRes.json();

        if (metricsData.status === 'error' || revenueData.status === 'error' || customersData.status === 'error') {
          throw new Error('Failed to fetch dashboard data');
        }

        // Combine lowStockAlerts and expiringInventoryCount
        const inventoryAlerts = (metricsData.data?.lowStockAlerts || 0) + (metricsData.data?.expiringInventoryCount || 0);

        setData({
          totalRevenueMTD: metricsData.data?.totalRevenueMTD || 0,
          totalRevenueYTD: metricsData.data?.totalRevenueYTD || 0,
          pendingApprovals: metricsData.data?.pendingApprovals || 0,
          inventoryAlerts,
          revenueByMonth: revenueData.data || [],
          topCustomers: customersData.data || [],
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-700 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Sales Dashboard</h1>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            label="Revenue MTD"
            value={`$${data.totalRevenueMTD.toLocaleString()}`}
            icon={DollarSign}
            iconColor="white"
          />
          <MetricCard
            label="Revenue YTD"
            value={`$${data.totalRevenueYTD.toLocaleString()}`}
            icon={TrendingUp}
            iconColor="emerald-300"
          />
          <MetricCard
            label="Pending Approvals"
            value={data.pendingApprovals}
            icon={Clock}
            iconColor="white"
          />
          <MetricCard
            label="Inventory Alerts"
            value={data.inventoryAlerts}
            icon={AlertTriangle}
            iconColor="yellow-300"
          />
        </div>

        {/* Revenue Chart */}
        <div className="mb-8">
          <RevenueChart data={data.revenueByMonth} />
        </div>

        {/* Top Customers Table */}
        <TopCustomersTable customers={data.topCustomers} />
      </div>
    </div>
  );
}
