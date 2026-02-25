import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Order, OrderStatus, Customer, Product, APIResponse } from '../../types';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [products, setProducts] = useState<{ [key: string]: Product }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOrder();
      fetchProducts();
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${id}`);
      const result: APIResponse<Order> = await response.json();

      if (result.status === 'success' && result.data) {
        setOrder(result.data);
        fetchCustomer(result.data.customerId);
      } else {
        setError(result.error || 'Failed to fetch order');
      }
    } catch (err) {
      setError('Error fetching order');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomer = async (customerId: string) => {
    try {
      const response = await fetch(`/api/customers/${customerId}`);
      const result: APIResponse<Customer> = await response.json();

      if (result.status === 'success' && result.data) {
        setCustomer(result.data);
      }
    } catch (err) {
      console.error('Error fetching customer:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const result: APIResponse<Product[]> = await response.json();

      if (result.status === 'success' && result.data) {
        const productMap: { [key: string]: Product } = {};
        result.data.forEach((product) => {
          productMap[product.id] = product;
        });
        setProducts(productMap);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const updateOrderStatus = async (newStatus: OrderStatus) => {
    if (!order) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result: APIResponse<Order> = await response.json();

      if (result.status === 'success' && result.data) {
        setOrder(result.data);
      } else {
        setError(result.error || 'Failed to update order status');
      }
    } catch (err) {
      setError('Error updating order status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    const colors = {
      Draft: 'bg-gray-200 text-gray-800',
      Submitted: 'bg-blue-200 text-blue-800',
      Approved: 'bg-green-200 text-green-800',
      Shipped: 'bg-purple-200 text-purple-800',
      Delivered: 'bg-teal-200 text-teal-800',
    };
    return colors[status];
  };

  const canApprove = order?.status === OrderStatus.Submitted;
  const canShip = order?.status === OrderStatus.Approved;
  const canDeliver = order?.status === OrderStatus.Shipped;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading order...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error || 'Order not found'}
        </div>
        <Link to="/orders" className="text-blue-600 hover:text-blue-800">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
        <Link
          to="/orders"
          className="text-blue-600 hover:text-blue-800"
        >
          Back to Orders
        </Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Order Information</h2>
            <div className="space-y-2">
              <p>
                <span className="font-medium">Order ID:</span> {order.id}
              </p>
              <p>
                <span className="font-medium">Status:</span>{' '}
                <span
                  className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </p>
              <p>
                <span className="font-medium">Created:</span>{' '}
                {new Date(order.createdAt).toLocaleString()}
              </p>
              {order.approvedAt && (
                <p>
                  <span className="font-medium">Approved:</span>{' '}
                  {new Date(order.approvedAt).toLocaleString()}
                </p>
              )}
              <p>
                <span className="font-medium">Requires Approval:</span>{' '}
                {order.requiresApproval ? 'Yes' : 'No'}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
            {customer ? (
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Name:</span> {customer.name}
                </p>
                <p>
                  <span className="font-medium">License Number:</span>{' '}
                  {customer.licenseNumber}
                </p>
                {customer.deaNumber && (
                  <p>
                    <span className="font-medium">DEA Number:</span>{' '}
                    {customer.deaNumber}
                  </p>
                )}
                <p>
                  <span className="font-medium">Address:</span> {customer.address}
                </p>
                <p>
                  <span className="font-medium">Contact:</span>{' '}
                  {customer.primaryContact}
                </p>
              </div>
            ) : (
              <p className="text-gray-500">Loading customer information...</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-4">Line Items</h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Product
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Lot Number
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Expiration
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Unit Price
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Line Total
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {order.lineItems.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-4 text-sm text-gray-900">
                  {products[item.productId]?.name || 'Unknown Product'}
                </td>
                <td className="px-4 py-4 text-sm text-gray-900">{item.quantity}</td>
                <td className="px-4 py-4 text-sm text-gray-900">{item.lotNumber}</td>
                <td className="px-4 py-4 text-sm text-gray-900">
                  {new Date(item.expirationDate).toLocaleDateString()}
                </td>
                <td className="px-4 py-4 text-sm text-gray-900">
                  ${item.unitPrice.toFixed(2)}
                </td>
                <td className="px-4 py-4 text-sm text-gray-900">
                  ${item.lineTotal.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 border-t pt-4 space-y-2">
          <div className="flex justify-end text-lg">
            <div className="w-64">
              <div className="flex justify-between mb-2">
                <span className="font-medium">Subtotal:</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="font-medium">Tax:</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t pt-2">
                <span>Total:</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Actions</h2>
        <div className="flex space-x-4">
          {canApprove && (
            <button
              onClick={() => updateOrderStatus(OrderStatus.Approved)}
              disabled={updating}
              className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {updating ? 'Updating...' : 'Approve Order'}
            </button>
          )}
          {canShip && (
            <button
              onClick={() => updateOrderStatus(OrderStatus.Shipped)}
              disabled={updating}
              className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {updating ? 'Updating...' : 'Mark as Shipped'}
            </button>
          )}
          {canDeliver && (
            <button
              onClick={() => updateOrderStatus(OrderStatus.Delivered)}
              disabled={updating}
              className="bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {updating ? 'Updating...' : 'Mark as Delivered'}
            </button>
          )}
          {!canApprove && !canShip && !canDeliver && (
            <p className="text-gray-500">
              No actions available for current order status.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
