import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Customer, Product, APIResponse, ControlledSchedule } from '../../types';
import OrderForm, { LineItemInput } from '../components/OrderForm';

const OrderNew: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [lineItems, setLineItems] = useState<LineItemInput[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchProducts();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers');
      const result: APIResponse<Customer[]> = await response.json();
      if (result.status === 'success' && result.data) {
        setCustomers(result.data);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const result: APIResponse<Product[]> = await response.json();
      if (result.status === 'success' && result.data) {
        setProducts(result.data.filter((p) => p.status === 'active'));
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const handleAddLineItem = (item: LineItemInput) => {
    setLineItems([...lineItems, item]);
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const calculateSubtotal = () => {
    return lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.1;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const validateOrder = async (): Promise<boolean> => {
    const validationErrors: string[] = [];
    const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

    if (!selectedCustomer) {
      validationErrors.push('Please select a customer');
      setErrors(validationErrors);
      return false;
    }

    if (lineItems.length === 0) {
      validationErrors.push('Please add at least one line item');
      setErrors(validationErrors);
      return false;
    }

    for (const item of lineItems) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;

      if (
        product.controlledSchedule !== ControlledSchedule.None &&
        !selectedCustomer.deaNumber
      ) {
        validationErrors.push(
          `Customer does not have a DEA number required for controlled substance: ${item.productName}`
        );
      }

      try {
        const inventoryResponse = await fetch(`/api/inventory?productId=${item.productId}`);
        const inventoryResult: APIResponse<any[]> = await inventoryResponse.json();

        if (inventoryResult.status === 'success' && inventoryResult.data) {
          const totalInventory = inventoryResult.data.reduce(
            (sum, inv) => sum + inv.quantity,
            0
          );

          if (totalInventory < item.quantity) {
            validationErrors.push(
              `Insufficient inventory for ${item.productName}. Available: ${totalInventory}, Requested: ${item.quantity}`
            );
          }
        }
      } catch (err) {
        console.error('Error checking inventory:', err);
      }
    }

    setErrors(validationErrors);
    return validationErrors.length === 0;
  };

  const handleSubmit = async () => {
    const isValid = await validateOrder();
    if (!isValid) return;

    setLoading(true);
    try {
      const orderData = {
        customerId: selectedCustomerId,
        lineItems: lineItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          lotNumber: item.lotNumber,
          expirationDate: item.expirationDate,
          unitPrice: item.unitPrice,
        })),
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const result: APIResponse<any> = await response.json();

      if (result.status === 'success' && result.data) {
        navigate(`/orders/${result.data.id}`);
      } else {
        setErrors([result.error || 'Failed to create order']);
      }
    } catch (err) {
      setErrors(['Error creating order']);
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex justify-center mb-8">
      <div className="flex items-center space-x-4">
        {[1, 2, 3].map((stepNum) => (
          <React.Fragment key={stepNum}>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= stepNum
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-300 text-gray-600'
              }`}
            >
              {stepNum}
            </div>
            {stepNum < 3 && (
              <div
                className={`w-16 h-1 ${
                  step > stepNum ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Step 1: Select Customer</h2>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Customer
        </label>
        <select
          value={selectedCustomerId}
          onChange={(e) => setSelectedCustomerId(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2"
        >
          <option value="">Select a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} - {customer.licenseNumber}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-6 flex justify-end">
        <button
          onClick={() => setStep(2)}
          disabled={!selectedCustomerId}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div>
      <h2 className="text-2xl font-bold mb-4">Step 2: Add Line Items</h2>

      <div className="mb-6">
        <OrderForm onAddItem={handleAddLineItem} availableProducts={products} />
      </div>

      {lineItems.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-xl font-semibold mb-4">Line Items</h3>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Product
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Quantity
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Lot Number
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Expiration
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Unit Price
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Line Total
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lineItems.map((item, index) => (
                <tr key={index}>
                  <td className="px-4 py-2 text-sm">{item.productName}</td>
                  <td className="px-4 py-2 text-sm">{item.quantity}</td>
                  <td className="px-4 py-2 text-sm">{item.lotNumber}</td>
                  <td className="px-4 py-2 text-sm">{item.expirationDate}</td>
                  <td className="px-4 py-2 text-sm">${item.unitPrice.toFixed(2)}</td>
                  <td className="px-4 py-2 text-sm">
                    ${(item.quantity * item.unitPrice).toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    <button
                      onClick={() => handleRemoveLineItem(index)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => setStep(1)}
          className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400"
        >
          Back
        </button>
        <button
          onClick={() => setStep(3)}
          disabled={lineItems.length === 0}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Review Order
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => {
    const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

    return (
      <div>
        <h2 className="text-2xl font-bold mb-4">Step 3: Review Order</h2>

        {errors.length > 0 && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <ul className="list-disc list-inside">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-xl font-semibold mb-4">Customer Information</h3>
          <div className="space-y-2">
            <p>
              <span className="font-medium">Name:</span> {selectedCustomer?.name}
            </p>
            <p>
              <span className="font-medium">License Number:</span>{' '}
              {selectedCustomer?.licenseNumber}
            </p>
            {selectedCustomer?.deaNumber && (
              <p>
                <span className="font-medium">DEA Number:</span>{' '}
                {selectedCustomer.deaNumber}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-xl font-semibold mb-4">Line Items</h3>
          <table className="min-w-full divide-y divide-gray-200 mb-4">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Product
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Quantity
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Unit Price
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                  Line Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lineItems.map((item, index) => (
                <tr key={index}>
                  <td className="px-4 py-2 text-sm">{item.productName}</td>
                  <td className="px-4 py-2 text-sm">{item.quantity}</td>
                  <td className="px-4 py-2 text-sm">${item.unitPrice.toFixed(2)}</td>
                  <td className="px-4 py-2 text-sm">
                    ${(item.quantity * item.unitPrice).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-lg">
              <span className="font-medium">Subtotal:</span>
              <span>${calculateSubtotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-medium">Tax (10%):</span>
              <span>${calculateTax().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold border-t pt-2">
              <span>Total:</span>
              <span>${calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <button
            onClick={() => setStep(2)}
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400"
          >
            Back
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Submitting...' : 'Submit Order'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create New Order</h1>

      {renderStepIndicator()}

      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
    </div>
  );
};

export default OrderNew;
