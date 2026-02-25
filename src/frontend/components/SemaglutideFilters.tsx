import { Filter, X } from 'lucide-react';

export interface FilterOptions {
  strengths: string[];
  brands: string[];
  dosageForms: string[];
}

interface SemaglutideFiltersProps {
  selectedStrengths: string[];
  selectedBrands: string[];
  selectedDosageForms: string[];
  onStrengthChange: (strengths: string[]) => void;
  onBrandChange: (brands: string[]) => void;
  onDosageFormChange: (dosageForms: string[]) => void;
  onClearAll: () => void;
}

const AVAILABLE_STRENGTHS = ['0.25mg', '0.5mg', '1mg', '2.4mg'];
const AVAILABLE_BRANDS = ['Ozempic', 'Wegovy', 'Rybelsus'];
const AVAILABLE_DOSAGE_FORMS = ['Injectable Pen', 'Oral Tablet'];

export default function SemaglutideFilters({
  selectedStrengths,
  selectedBrands,
  selectedDosageForms,
  onStrengthChange,
  onBrandChange,
  onDosageFormChange,
  onClearAll,
}: SemaglutideFiltersProps) {
  const handleCheckboxChange = (
    value: string,
    selected: string[],
    onChange: (values: string[]) => void
  ) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const hasActiveFilters =
    selectedStrengths.length > 0 ||
    selectedBrands.length > 0 ||
    selectedDosageForms.length > 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Filter className="w-5 h-5 text-blue-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearAll}
            className="flex items-center text-sm text-red-600 hover:text-red-700 font-medium"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Strength Filter */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Strength</h3>
          <div className="space-y-2">
            {AVAILABLE_STRENGTHS.map(strength => (
              <label key={strength} className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedStrengths.includes(strength)}
                  onChange={() => handleCheckboxChange(strength, selectedStrengths, onStrengthChange)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{strength}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Brand Filter */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Brand</h3>
          <div className="space-y-2">
            {AVAILABLE_BRANDS.map(brand => (
              <label key={brand} className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => handleCheckboxChange(brand, selectedBrands, onBrandChange)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{brand}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Dosage Form Filter */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Dosage Form</h3>
          <div className="space-y-2">
            {AVAILABLE_DOSAGE_FORMS.map(form => (
              <label key={form} className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedDosageForms.includes(form)}
                  onChange={() => handleCheckboxChange(form, selectedDosageForms, onDosageFormChange)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{form}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
