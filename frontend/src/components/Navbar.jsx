import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Wallet, Menu, X, Wifi, WifiOff, LogOut, User, ChevronDown } from 'lucide-react';
import { api } from '../services/api';

export default function Navbar({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [balance, setBalance] = useState(0);
  const [offline, setOffline] = useState(false);
  const location = useLocation();

  const fetchWalletDetails = async () => {
    if (!user) {
      setBalance(0);
      return;
    }
    try {
      const res = await api.getWallet();
      if (res.success && res.data) {
        setBalance(res.data.balance);
      }
      setOffline(api.isOffline());
    } catch (e) {
      setOffline(true);
    }
  };

  useEffect(() => {
    fetchWalletDetails();
    if (user) {
      const interval = setInterval(fetchWalletDetails, 3000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const isActive = (path) => location.pathname === path;

  const links = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    ...(user ? [{ name: 'My Bookings', path: '/my-bookings' }] : []),
    { name: 'Wallet', path: '/wallet' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 glass-panel backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-widest bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink bg-clip-text text-transparent animate-pulse-glow">
                BOOKO
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/20">
                Stellar
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex space-x-6 text-sm font-medium">
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`transition-all duration-300 py-2 relative group ${
                  isActive(link.path) 
                    ? 'text-cyber-blue text-glow-blue' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.name}
                <span className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyber-blue to-cyber-purple transition-transform duration-300 origin-left ${
                  isActive(link.path) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`} />
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* System Status */}
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              offline 
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                : 'bg-cyber-green/10 text-cyber-green border-cyber-green/20'
            }`}>
              {offline ? <WifiOff size={12} /> : <Wifi size={12} />}
              <span>{offline ? 'SIMULATOR' : 'CORE LINKED'}</span>
            </div>

            {/* Wallet Info (Only when logged in) */}
            {user && (
              <Link 
                to="/wallet" 
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 hover:border-cyber-blue/40 transition-all duration-300"
              >
                <Wallet size={16} className="text-cyber-blue" />
                <span className="text-white font-bold text-sm tracking-tight text-glow-blue">
                  ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </Link>
            )}

            {/* Auth section */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 hover:text-white transition-all"
                >
                  <User size={14} className="text-cyber-purple" />
                  <span>{user.name}</span>
                  <ChevronDown size={12} className={`transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Dropdown */}
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-slate-950/95 p-1.5 shadow-2xl backdrop-blur-md z-50">
                    <Link
                      to="/my-bookings"
                      className="block px-3.5 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                    >
                      My Bookings
                    </Link>
                    <Link
                      to="/wallet"
                      className="block px-3.5 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                    >
                      Wallet Details
                    </Link>
                    <button
                      onClick={onLogout}
                      className="w-full text-left flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold text-red-400 hover:bg-red-500/15 hover:text-red-300 transition-all border-t border-white/5 mt-1"
                    >
                      <LogOut size={12} /> Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-cyber-blue text-black hover:shadow-neon-blue transition-all duration-300"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Hamburger Menu Toggle (Mobile) */}
          <div className="flex md:hidden items-center gap-2">
            {user && (
              <Link 
                to="/wallet" 
                className="flex items-center gap-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-xs"
              >
                <Wallet size={12} className="text-cyber-blue" />
                <span className="text-white font-bold">₹{Math.round(balance)}</span>
              </Link>
            )}

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/5 focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass-panel-heavy border-t border-white/10 py-4 px-6 space-y-3">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`block py-2 rounded-md text-base font-semibold transition-all duration-200 ${
                isActive(link.path) 
                  ? 'text-cyber-blue pl-2 border-l-2 border-cyber-blue bg-cyber-blue/5' 
                  : 'text-slate-300 hover:text-white hover:bg-white/5 pl-2'
              }`}
            >
              {link.name}
            </Link>
          ))}
          
          <div className="pt-4 border-t border-white/5 space-y-2.5">
            {user ? (
              <>
                <div className="text-xs text-slate-400 pl-2">Logged in: <strong className="text-white">{user.name}</strong></div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-all"
                >
                  <LogOut size={12} /> Log out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="py-2.5 text-center rounded-lg border border-white/10 text-slate-300 text-xs font-bold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="py-2.5 text-center rounded-lg bg-cyber-blue text-black text-xs font-bold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
