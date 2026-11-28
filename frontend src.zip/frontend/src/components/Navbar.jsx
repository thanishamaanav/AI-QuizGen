import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrainCircuit, LayoutDashboard, History, PlusCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4 mr-2" /> },
    { name: 'Create Quiz', path: '/setup', icon: <PlusCircle className="w-4 h-4 mr-2" /> },
    { name: 'History', path: '/history', icon: <History className="w-4 h-4 mr-2" /> },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <BrainCircuit className="h-8 w-8 text-indigo-600" />
              <span className="font-bold text-xl text-slate-900 hidden sm:block">AI QuizGen</span>
            </Link>
            
            {user && (
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path || (location.pathname.startsWith('/quiz') && link.path === '/setup');
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                        isActive 
                          ? 'border-indigo-500 text-slate-900' 
                          : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                      }`}
                    >
                      {link.icon}
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {!user ? (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="secondary" className="px-4 py-1.5 text-sm">Log in</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" className="px-4 py-1.5 text-sm">Sign up</Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-700 hidden sm:block">
                  Hi, {user.name}
                </span>
                <button 
                  onClick={handleLogout}
                  className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4 sm:mr-1" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center sm:hidden gap-4 ml-4">
               {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`text-sm font-medium ${
                      location.pathname === link.path ? 'text-indigo-600' : 'text-slate-500'
                    }`}
                    aria-label={link.name}
                  >
                    {link.icon}
                  </Link>
               ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
