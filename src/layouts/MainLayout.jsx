import { useLocation } from 'react-router-dom';
import Header from '../components/ui/Header';
import Sidebar from '../components/ui/Sidebar';
import SettingsSidebar from '../components/ui/SettingsSidebar';
import MainContent from '../components/ui/MainContent';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const showSettingsSidebar = location.pathname.startsWith('/settings');

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        {showSettingsSidebar ? <SettingsSidebar /> : <Sidebar />}
        <MainContent>{children}</MainContent>
      </div>
    </div>
  );
};

export default MainLayout;