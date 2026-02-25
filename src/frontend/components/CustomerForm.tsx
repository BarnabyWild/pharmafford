import React, { useState } from 'react';
import { Customer } from '../../types';

interface CustomerFormProps {
  initialData?: Partial<Customer>;
  onSubmit: (data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onCancel: () => void;
  isEdit?: boolean;
}

const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData = {},
  onSubmit,
  onCancel,
  isEdit = false,
}) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    deaNumber: initialData.deaNumber || '',
    licenseNumber: initialData.licenseNumber || '',
    address: initialData.address || '',
    primaryContact: initialData.primaryContact || '',
    paymentTerms: initialData.paymentTerms || 'Net30',
    creditLimit: initialData.creditLimit || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateDEANumber = (dea: string): boolean => {
    // Basic DEA number format: 2 letters followed by 7 digits
    const deaRegex = /^[A-Z]{2}\d{7}$/;
    return deaRegex.test(dea);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors['name'] = 'Customer name is required';
    }

    if (!formData.deaNumber.trim()) {
      newErrors['deaNumber'] = 'DEA number is required';
    } else if (!validateDEANumber(formData.deaNumber)) {
      newErrors['deaNumber'] = 'Invalid DEA number format (e.g., AB1234563)';
    }

    if (!formData.licenseNumber.trim()) {
      newErrors['licenseNumber'] = 'License number is required';
    }

    if (!formData.address.trim()) {
      newErrors['address'] = 'Address is required';
    }

    if (!formData.primaryContact.trim()) {
      newErrors['primaryContact'] = 'Primary contact is required';
    }

    if (formData.creditLimit < 0) {
      newErrors['creditLimit'] = 'Credit limit cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData as Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>);
    } catch (error) {
      setErrors({ submit: 'Failed to save customer. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'creditLimit' ? Number(value) : value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-6">
          {isEdit ? 'Edit Customer' : 'New Customer'}
        </h2>

        {errors['submit'] && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
            {errors['submit']}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Customer Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors['name'] ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors['name'] && <p className="mt-1 text-sm text-red-600">{errors['name']}</p>}
          </div>

          <div>
            <label htmlFor="deaNumber" className="block text-sm font-medium text-gray-700 mb-2">
              DEA Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="deaNumber"
              name="deaNumber"
              value={formData.deaNumber}
              onChange={handleChange}
              placeholder="AB1234563"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors['deaNumber'] ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors['deaNumber'] && (
              <p className="mt-1 text-sm text-red-600">{errors['deaNumber']}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="licenseNumber"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              License Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="licenseNumber"
              name="licenseNumber"
              value={formData.licenseNumber}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors['licenseNumber'] ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors['licenseNumber'] && (
              <p className="mt-1 text-sm text-red-600">{errors['licenseNumber']}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
              Address <span className="text-red-500">*</span>
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors['address'] ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors['address'] && <p className="mt-1 text-sm text-red-600">{errors['address']}</p>}
          </div>

          <div>
            <label
              htmlFor="primaryContact"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Primary Contact <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="primaryContact"
              name="primaryContact"
              value={formData.primaryContact}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors['primaryContact'] ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors['primaryContact'] && (
              <p className="mt-1 text-sm text-red-600">{errors['primaryContact']}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="paymentTerms"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Payment Terms <span className="text-red-500">*</span>
            </label>
            <select
              id="paymentTerms"
              name="paymentTerms"
              value={formData.paymentTerms}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Net30">Net 30</option>
              <option value="Net60">Net 60</option>
              <option value="Net90">Net 90</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="creditLimit"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Credit Limit <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input
                type="number"
                id="creditLimit"
                name="creditLimit"
                value={formData.creditLimit}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={`w-full pl-8 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors['creditLimit'] ? 'border-red-500' : 'border-gray-300'
                }`}
              />
            </div>
            {errors['creditLimit'] && (
              <p className="mt-1 text-sm text-red-600">{errors['creditLimit']}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Customer' : 'Create Customer'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default CustomerForm;
