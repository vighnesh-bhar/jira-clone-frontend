import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Users, CreditCard, ArrowLeft } from 'lucide-react';

const SettingsSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { to: '/settings/profile', label: 'Profile', icon: User },
    { to: '/settings/team', label: 'Team', icon: Users },
    { to: '/settings/billing', label: 'Billing', icon: CreditCard },
  ];

  return (
    <aside className="w-50 bg-sidebar text-foreground-muted p-6 border-r border-accent-border">
      <div className="flex items-center gap-2 mb-8">
        <button
          onClick={() => navigate('/')}
          className="hover:text-foreground transition-colors"
          aria-label="Back to dashboard"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="text-l font-bold">Settings</div>
      </div>
      <nav className="flex flex-col gap-2">
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`hover:bg-primary-hover p-3 rounded-lg text-base flex items-center gap-2 ${
              location.pathname === to ? 'bg-primary text-primary-foreground' : ''
            }`}
          >
            <Icon className="inline-block" />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default SettingsSidebar;
