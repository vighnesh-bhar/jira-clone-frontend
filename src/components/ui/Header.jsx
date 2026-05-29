import { useDispatch, useSelector } from 'react-redux';
import { performLogout } from '../../store/authSlice';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Settings } from 'lucide-react';
import { useState } from 'react';
import SearchBar from './SearchBar';
import NotificationDropdown from './NotificationDropdown';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains('dark')
  );
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    dispatch(performLogout());
    navigate('/login');
  };

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    setIsDarkMode((prev) => !prev);
  };

  return (
    <header className="bg-border text-text-h p-4 flex items-center border border-ring gap-4">
      <div className="text-2xl font-bold shrink-0">Admin Dashboard</div>

      <SearchBar />

      <div className="flex items-center gap-4 shrink-0">
        <span>{user?.name}</span>

        <button
          type="button"
          onClick={toggleTheme}
          className="text-text hover:text-text transition-colors"
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <NotificationDropdown />

        <button
          type="button"
          onClick={() => navigate('/settings/team')}
          className="text-text hover:text-text transition-colors"
          aria-label="Open settings"
        >
          <Settings size={20} />
        </button>

        <button
          onClick={handleLogout}
          className="bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 rounded transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
