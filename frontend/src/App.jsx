import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ThreeBackground from './components/ThreeBackground';
import { api } from './services/api';

// Pages
import Home from './pages/Home';
import Services from './pages/Services';
import Booking from './pages/Booking';
import Wallet from './pages/Wallet';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import MyBookings from './pages/MyBookings';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const activeUser = api.getCurrentUser();
    setUser(activeUser);
    setLoading(false);
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-2 border-cyber-blue/30 border-t-cyber-blue rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <div className="relative min-h-screen flex flex-col">
        {/* Stellar R3F background */}
        <ThreeBackground />

        {/* Navigation */}
        <Navbar user={user} onLogout={handleLogout} />

        {/* Page Content */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route 
              path="/booking" 
              element={user ? <Booking /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/wallet" 
              element={user ? <Wallet /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/my-bookings" 
              element={user ? <MyBookings /> : <Navigate to="/login" replace />} 
            />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route 
              path="/login" 
              element={!user ? <Login onAuthSuccess={handleAuthSuccess} /> : <Navigate to="/services" replace />} 
            />
            <Route 
              path="/register" 
              element={!user ? <Register onAuthSuccess={handleAuthSuccess} /> : <Navigate to="/services" replace />} 
            />
          </Routes>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </Router>
  );
}
