import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;
}

export default function MetricCard({ label, value, icon: Icon, iconColor = 'white' }: MetricCardProps) {
  const iconColorClass = {
    'white': 'text-white',
    'emerald-300': 'text-emerald-300',
    'yellow-300': 'text-yellow-300',
    'blue-300': 'text-blue-300',
  }[iconColor] || 'text-white';

  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium opacity-90">{label}</h3>
        <Icon className={`w-6 h-6 ${iconColorClass}`} />
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
