import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductForm } from '../components/ProductForm';

export const CreateProduct: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/products');
  };

  const handleCancel = () => {
    navigate('/products');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Create New Product</h1>
        <p className="mt-2 text-sm text-gray-600">
          Add a new product to your pharmaceutical inventory
        </p>
      </div>
      <ProductForm onSuccess={handleSuccess} onCancel={handleCancel} />
    </div>
  );
};
