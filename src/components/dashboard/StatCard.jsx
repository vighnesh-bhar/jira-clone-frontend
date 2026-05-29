import { Loader2 } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, loading, accent = false }) => (
  <div className="border border-border p-5 rounded-lg bg-bg shadow-custom flex items-start gap-4">
    {Icon && (
      <div className={`p-2 rounded-md bg-card ${accent ? 'text-red-500' : 'text-primary'}`}>
        <Icon size={22} />
      </div>
    )}
    <div className="flex-1 min-w-0">
      <p className="text-sm text-text mb-1">{title}</p>
      {loading ? (
        <Loader2 size={18} className="animate-spin text-primary mt-1" />
      ) : (
        <p className={`text-2xl font-heading font-bold ${accent ? 'text-red-500' : 'text-text-h'}`}>
          {value ?? '—'}
        </p>
      )}
    </div>
  </div>
);

export default StatCard;
