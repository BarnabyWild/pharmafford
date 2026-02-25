import { useState, useMemo } from 'react';
import { Pill, AlertCircle } from 'lucide-react';
import SemaglutideProductCard from '../components/SemaglutideProductCard';
import SemaglutideFilters from '../components/SemaglutideFilters';
import { Product, ProductCategory, ControlledSchedule, StorageRequirement } from '../../types';

// Mock data for Semaglutide products
const SEMAGLUTIDE_PRODUCTS: Product[] = [
  {
    id: 'sem-001',
    name: 'Ozempic 0.25mg/0.5mg Pen',
    ndcCode: '0169-4018-13',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '0.25mg',
    unitPrice: 899.99,
    wholesalePrice: 749.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'sem-002',
    name: 'Ozempic 0.5mg Pen',
    ndcCode: '0169-4018-14',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '0.5mg',
    unitPrice: 949.99,
    wholesalePrice: 799.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'sem-003',
    name: 'Ozempic 1mg Pen',
    ndcCode: '0169-4018-15',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '1mg',
    unitPrice: 999.99,
    wholesalePrice: 849.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'sem-004',
    name: 'Wegovy 0.25mg Pen',
    ndcCode: '0169-4517-01',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '0.25mg',
    unitPrice: 1349.99,
    wholesalePrice: 1149.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'sem-005',
    name: 'Wegovy 0.5mg Pen',
    ndcCode: '0169-4517-02',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '0.5mg',
    unitPrice: 1399.99,
    wholesalePrice: 1199.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'sem-006',
    name: 'Wegovy 1mg Pen',
    ndcCode: '0169-4517-03',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '1mg',
    unitPrice: 1449.99,
    wholesalePrice: 1249.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'sem-007',
    name: 'Wegovy 2.4mg Pen',
    ndcCode: '0169-4517-04',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Injectable Pen',
    strength: '2.4mg',
    unitPrice: 1549.99,
    wholesalePrice: 1349.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'sem-008',
    name: 'Rybelsus 7mg Tablet',
    ndcCode: '0169-4800-30',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Oral Tablet',
    strength: '1mg',
    unitPrice: 899.99,
    wholesalePrice: 749.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
  },
  {
    id: 'sem-009',
    name: 'Rybelsus 14mg Tablet',
    ndcCode: '0169-4801-30',
    manufacturer: 'Novo Nordisk',
    dosageForm: 'Oral Tablet',
    strength: '2.4mg',
    unitPrice: 949.99,
    wholesalePrice: 799.99,
    controlledSchedule: ControlledSchedule.None,
    storageRequirement: StorageRequirement.Refrigerated,
    status: 'active',
    category: ProductCategory.Specialty,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
  },
];

export default function SemaglutideProducts() {
  const [selectedStrengths, setSelectedStrengths] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedDosageForms, setSelectedDosageForms] = useState<string[]>([]);

  // Filter products based on selected filters
  const filteredProducts = useMemo(() => {
    return SEMAGLUTIDE_PRODUCTS.filter(product => {
      // Filter by strength
      if (selectedStrengths.length > 0 && !selectedStrengths.includes(product.strength)) {
        return false;
      }

      // Filter by brand (extract brand from product name)
      if (selectedBrands.length > 0) {
        const productBrand = product.name.split(' ')[0]; // Gets "Ozempic", "Wegovy", or "Rybelsus"
        if (!selectedBrands.includes(productBrand)) {
          return false;
        }
      }

      // Filter by dosage form
      if (selectedDosageForms.length > 0 && !selectedDosageForms.includes(product.dosageForm)) {
        return false;
      }

      return true;
    });
  }, [selectedStrengths, selectedBrands, selectedDosageForms]);

  const handleClearAllFilters = () => {
    setSelectedStrengths([]);
    setSelectedBrands([]);
    setSelectedDosageForms([]);
  };

  const handleAddToCart = (product: Product) => {
    // TODO: Implement add to cart functionality
    console.log('Add to cart:', product);
    alert(`Added ${product.name} to cart`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center mb-2">
            <Pill className="w-8 h-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Semaglutide Products</h1>
          </div>
          <p className="text-gray-600">
            Browse our selection of GLP-1 receptor agonist medications for type 2 diabetes and weight management
          </p>
        </div>

        {/* Important Notice */}
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                Refrigeration Required
              </h3>
              <p className="text-sm text-blue-800">
                All Semaglutide products must be stored between 36°F to 46°F (2°C to 8°C).
                Do not freeze. Ensure proper cold chain logistics for all orders.
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <SemaglutideFilters
          selectedStrengths={selectedStrengths}
          selectedBrands={selectedBrands}
          selectedDosageForms={selectedDosageForms}
          onStrengthChange={setSelectedStrengths}
          onBrandChange={setSelectedBrands}
          onDosageFormChange={setSelectedDosageForms}
          onClearAll={handleClearAllFilters}
        />

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Showing <span className="font-semibold text-gray-900">{filteredProducts.length}</span> of{' '}
            <span className="font-semibold text-gray-900">{SEMAGLUTIDE_PRODUCTS.length}</span> products
          </p>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <SemaglutideProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters to see more results
            </p>
            <button
              onClick={handleClearAllFilters}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
