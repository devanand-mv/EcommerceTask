import React, { useState } from 'react';
import { X, LogIn, UserPlus, AlertCircle } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [activeMode, setActiveMode] = useState('login'); // 'login' or 'register'
  
  // Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleModeChange = (mode) => {
    setActiveMode(mode);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    if (activeMode === 'register' && !username.trim()) {
      setErrorMsg('Username is required for registration.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const endpoint = activeMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const bodyData = activeMode === 'login' 
        ? { email, password }
        : { username, email, password, role: isAdmin ? 'admin' : 'user' };

      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      // Success
      localStorage.setItem('ecommerce_token', data.token);
      localStorage.setItem('ecommerce_user', JSON.stringify(data.user));
      onAuthSuccess(data.user);
      onClose();
      
      // Reset fields
      setUsername('');
      setEmail('');
      setPassword('');
      setIsAdmin(false);
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 1100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(5px)'
        }}
      />

      {/* Panel */}
      <div 
        className="glass-panel animate-slide-up"
        style={{
          position: 'relative',
          width: '90%',
          maxWidth: '400px',
          padding: '32px',
          background: 'rgba(15, 23, 42, 0.95)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Close Button */}
        <button 
          className="btn btn-secondary" 
          onClick={onClose}
          style={{ 
            position: 'absolute', 
            top: '20px', 
            right: '20px', 
            padding: '6px', 
            borderRadius: '50%',
            display: 'flex' 
          }}
        >
          <X size={16} />
        </button>

        {/* Tab Selection */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '8px', 
          marginBottom: '24px',
          background: 'rgba(0,0,0,0.2)',
          padding: '4px',
          borderRadius: '10px'
        }}>
          <button
            onClick={() => handleModeChange('login')}
            style={{
              padding: '10px',
              borderRadius: '8px',
              background: activeMode === 'login' ? 'rgba(255,255,255,0.08)' : 'none',
              border: 'none',
              cursor: 'pointer',
              fontWeight: activeMode === 'login' ? 700 : 500,
              color: activeMode === 'login' ? '#fff' : 'var(--text-muted)',
              fontSize: '14px',
              transition: 'var(--transition-smooth)'
            }}
          >
            Sign In
          </button>
          
          <button
            onClick={() => handleModeChange('register')}
            style={{
              padding: '10px',
              borderRadius: '8px',
              background: activeMode === 'register' ? 'rgba(255,255,255,0.08)' : 'none',
              border: 'none',
              cursor: 'pointer',
              fontWeight: activeMode === 'register' ? 700 : 500,
              color: activeMode === 'register' ? '#fff' : 'var(--text-muted)',
              fontSize: '14px',
              transition: 'var(--transition-smooth)'
            }}
          >
            Create Account
          </button>
        </div>

        {/* Title */}
        <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '20px', textAlign: 'center' }}>
          {activeMode === 'login' ? 'Welcome Back' : 'Join NebulaStore'}
        </h3>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {activeMode === 'register' && (
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="form-input"
                placeholder="e.g. alex_stone"
                required
              />
            </div>
          )}

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Direct admin seeding option */}
          {activeMode === 'register' && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              marginTop: '4px',
              background: 'rgba(168, 85, 247, 0.05)',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(168, 85, 247, 0.15)'
            }}>
              <input
                type="checkbox"
                id="admin-chk"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                style={{ 
                  cursor: 'pointer',
                  width: '15px',
                  height: '15px',
                  accentColor: 'var(--color-secondary)'
                }}
              />
              <label htmlFor="admin-chk" style={{ 
                fontSize: '12px', 
                fontWeight: 600, 
                color: 'var(--text-main)', 
                cursor: 'pointer',
                userSelect: 'none'
              }}>
                Register as Admin Administrator
              </label>
            </div>
          )}

          {errorMsg && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              fontSize: '13px', 
              color: 'var(--color-accent)',
              marginTop: '4px'
            }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
          >
            {activeMode === 'login' ? <LogIn size={15} /> : <UserPlus size={15} />}
            {loading ? 'Processing...' : activeMode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

        </form>

        {/* Credentials reminder */}
        {activeMode === 'login' && (
          <div style={{ 
            fontSize: '11px', 
            color: 'var(--text-muted)', 
            marginTop: '20px', 
            textAlign: 'center', 
            background: 'rgba(255,255,255,0.02)',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>Demo accounts:</div>
            <div>Admin: <span style={{ color: '#fff' }}>admin@shop.com</span> / <span style={{ color: '#fff' }}>adminpassword</span></div>
            <div>User: <span style={{ color: '#fff' }}>user@shop.com</span> / <span style={{ color: '#fff' }}>userpassword</span></div>
          </div>
        )}
      </div>
    </div>
  );
}
