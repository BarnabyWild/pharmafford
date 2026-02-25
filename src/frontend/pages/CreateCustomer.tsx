import React from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerForm from '../components/CustomerForm';
import { Customer } from '../../types';

const CreateCustomer: React.FC = () => {
  const navigate = useNavigate();

  const handleSubmit = async (
    data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<void> => {
    const response = await fetch('/api/customers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create customer');
    }

    const result = await response.json();
    navigate(`/customers/${result.data.id}`);
  };

  const handleCancel = () => {
    navigate('/customers');
  };

  return (
    <div className="p-6">
      <CustomerForm onSubmit={handleSubmit} onCancel={handleCancel} isEdit={false} />
    </div>
  );
};

export default CreateCustomer;
