import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrainCircuit, LogOut } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="border-b border-white/5 bg-[#0f111a]/60 backdrop-blur-xl sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl h-20 flex items-center justify-between">
                <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-3 group">
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2.5 rounded-xl group-hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all duration-300">
                        <BrainCircuit size={22} className="text-white" />
                    </div>
                    <span className="font-extrabold text-2xl tracking-tight text-white group-hover:text-indigo-100 transition-colors">
                        PathFinder<span className="text-indigo-400">.AI</span>
                    </span>
                </Link>

                {user && (
                    <div className="flex items-center gap-1 sm:gap-4 bg-[#151928]/50 p-1.5 rounded-2xl border border-white/5">
                        <Link
                            to="/dashboard"
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive('/dashboard') ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/learn"
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive('/learn') ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                        >
                            Learn
                        </Link>

                        <div className="h-6 w-px bg-slate-700/50 mx-2 hidden sm:block"></div>

                        <div className="hidden sm:flex items-center gap-3 ml-2 pr-2">
                            <div className="text-sm font-bold text-slate-200">{user.name}</div>
                            <button
                                onClick={handleLogout}
                                className="p-2 bg-slate-800/50 text-slate-400 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors group"
                                title="Logout"
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                        {/* Mobile Logout */}
                        <div className="sm:hidden block">
                            <button
                                onClick={handleLogout}
                                className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                                title="Logout"
                            >
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
