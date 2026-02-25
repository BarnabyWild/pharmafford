import { Link } from 'react-router-dom';

interface TopCustomer {
  id: string;
  name: string;
  revenue: number;
}

interface TopCustomersTableProps {
  customers: TopCustomer[];
}

export default function TopCustomersTable({ customers }: TopCustomersTableProps) {
  return (
    <div className="bg-slate-50 rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Top 10 Customers</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Customer Name</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-700">Total Revenue</th>
              <th className="text-center py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-8 text-gray-500">
                  No customer data available
                </td>
              </tr>
            ) : (
              customers.map((customer, index) => (
                <tr
                  key={customer.id}
                  className="border-b border-gray-100 hover:bg-blue-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <span className="mr-3 text-sm font-medium text-gray-500">#{index + 1}</span>
                      <span className="text-gray-800">{customer.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600">
                    ${customer.revenue.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Link
                      to={`/customers/${customer.id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      View Details
                    </Link>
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
