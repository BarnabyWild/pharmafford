import React, { useState } from 'react';
import { z } from 'zod';
import { Product, ProductCategory, ControlledSchedule, StorageRequirement } from '../../types';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  ndcCode: z.string().min(1, 'NDC Code is required'),
  manufacturer: z.string().min(1, 'Manufacturer is required'),
  dosageForm: z.string().min(1, 'Dosage Form is required'),
  strength: z.string().min(1, 'Strength is required'),
  unitPrice: z.number().min(0, 'Unit price must be positive'),
  wholesalePrice: z.number().min(0, 'Wholesale price must be positive'),
  category: z.nativeEnum(ProductCategory),
  controlledSchedule: z.nativeEnum(ControlledSchedule),
  storageRequirement: z.nativeEnum(StorageRequirement),
  status: z.enum(['active', 'inactive']),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  product?: Product;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({ product, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<ProductFormData>({
    name: product?.name || '',
    ndcCode: product?.ndcCode || '',
    manufacturer: product?.manufacturer || '',
    dosageForm: product?.dosageForm || '',
    strength: product?.strength || '',
    unitPrice: product?.unitPrice || 0,
    wholesalePrice: product?.wholesalePrice || 0,
    category: product?.category || ProductCategory.OTC,
    controlledSchedule: product?.controlledSchedule || ControlledSchedule.None,
    storageRequirement: product?.storageRequirement || StorageRequirement.RoomTemp,
    status: product?.status || 'active',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'unitPrice' || name === 'wholesalePrice' ? parseFloat(value) || 0 : value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    try {
      // Validate form data
      const validatedData = productSchema.parse(formData);

      // Determine API endpoint and method
      const url = product ? `/api/products/${product.id}` : '/api/products';
      const method = product ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validatedData),
      });

      if (!response.ok) {
        throw new Error('Failed to save product');
      }

      onSuccess?.();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ submit: 'Failed to save product. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Name *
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

        {/* NDC Code */}
        <div>
          <label htmlFor="ndcCode" className="block text-sm font-medium text-gray-700 mb-1">
            NDC Code *
          </label>
          <input
            type="text"
            id="ndcCode"
            name="ndcCode"
            value={formData.ndcCode}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['ndcCode'] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors['ndcCode'] && <p className="mt-1 text-sm text-red-600">{errors['ndcCode']}</p>}
        </div>

        {/* Manufacturer */}
        <div>
          <label htmlFor="manufacturer" className="block text-sm font-medium text-gray-700 mb-1">
            Manufacturer *
          </label>
          <input
            type="text"
            id="manufacturer"
            name="manufacturer"
            value={formData.manufacturer}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['manufacturer'] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors['manufacturer'] && <p className="mt-1 text-sm text-red-600">{errors['manufacturer']}</p>}
        </div>

        {/* Dosage Form */}
        <div>
          <label htmlFor="dosageForm" className="block text-sm font-medium text-gray-700 mb-1">
            Dosage Form *
          </label>
          <input
            type="text"
            id="dosageForm"
            name="dosageForm"
            value={formData.dosageForm}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['dosageForm'] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors['dosageForm'] && <p className="mt-1 text-sm text-red-600">{errors['dosageForm']}</p>}
        </div>

        {/* Strength */}
        <div>
          <label htmlFor="strength" className="block text-sm font-medium text-gray-700 mb-1">
            Strength *
          </label>
          <input
            type="text"
            id="strength"
            name="strength"
            value={formData.strength}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['strength'] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors['strength'] && <p className="mt-1 text-sm text-red-600">{errors['strength']}</p>}
        </div>

        {/* Unit Price */}
        <div>
          <label htmlFor="unitPrice" className="block text-sm font-medium text-gray-700 mb-1">
            Unit Price *
          </label>
          <input
            type="number"
            id="unitPrice"
            name="unitPrice"
            step="0.01"
            value={formData.unitPrice}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['unitPrice'] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors['unitPrice'] && <p className="mt-1 text-sm text-red-600">{errors['unitPrice']}</p>}
        </div>

        {/* Wholesale Price */}
        <div>
          <label htmlFor="wholesalePrice" className="block text-sm font-medium text-gray-700 mb-1">
            Wholesale Price *
          </label>
          <input
            type="number"
            id="wholesalePrice"
            name="wholesalePrice"
            step="0.01"
            value={formData.wholesalePrice}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['wholesalePrice'] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors['wholesalePrice'] && <p className="mt-1 text-sm text-red-600">{errors['wholesalePrice']}</p>}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['category'] ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {Object.values(ProductCategory).map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors['category'] && <p className="mt-1 text-sm text-red-600">{errors['category']}</p>}
        </div>

        {/* Controlled Schedule */}
        <div>
          <label htmlFor="controlledSchedule" className="block text-sm font-medium text-gray-700 mb-1">
            Controlled Schedule *
          </label>
          <select
            id="controlledSchedule"
            name="controlledSchedule"
            value={formData.controlledSchedule}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['controlledSchedule'] ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {Object.values(ControlledSchedule).map(schedule => (
              <option key={schedule} value={schedule}>
                {schedule}
              </option>
            ))}
          </select>
          {errors['controlledSchedule'] && <p className="mt-1 text-sm text-red-600">{errors['controlledSchedule']}</p>}
        </div>

        {/* Storage Requirement */}
        <div>
          <label htmlFor="storageRequirement" className="block text-sm font-medium text-gray-700 mb-1">
            Storage Requirement *
          </label>
          <select
            id="storageRequirement"
            name="storageRequirement"
            value={formData.storageRequirement}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['storageRequirement'] ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {Object.values(StorageRequirement).map(req => (
              <option key={req} value={req}>
                {req}
              </option>
            ))}
          </select>
          {errors['storageRequirement'] && <p className="mt-1 text-sm text-red-600">{errors['storageRequirement']}</p>}
        </div>

        {/* Status Toggle */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Status *
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors['status'] ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {errors['status'] && <p className="mt-1 text-sm text-red-600">{errors['status']}</p>}
        </div>
      </div>

      {errors['submit'] && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {errors['submit']}
        </div>
      )}

      <div className="flex gap-3 justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
};
