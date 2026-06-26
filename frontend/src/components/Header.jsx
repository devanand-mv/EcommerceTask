import React from 'react';
import { ShoppingCart, LogOut, LogIn, User, Shield, ClipboardList } from 'lucide-react';

export default function Header({ user, onLogout, onAuthClick, onCartToggle, cartCount, activeTab, setActiveTab }) {
  return (
    <header className="glass-panel" style={{ 
      position: 'sticky', 
      top: 20, 
      zIndex: 100, 
      marginBottom: 30, 
      borderRadius: '20px',
      padding: '16px 28px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <div 
          onClick={() => setActiveTab('catalog')} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 10, 
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: '22px',
            background: 'linear-gradient(135deg, #818cf8, #c084fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.5px'
          }}
        >
          <span style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            color: '#fff',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '900',
            boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)',
            WebkitTextFillColor: '#fff'
          }}>
            N
          </span>
          NebulaStore
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button 
            className={`btn ${activeTab === 'catalog' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', fontSize: '14px', borderRadius: '8px' }}
            onClick={() => setActiveTab('catalog')}
          >
            Catalog
          </button>
          
          {user && (
            <button 
              className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 16px', fontSize: '14px', borderRadius: '8px' }}
              onClick={() => setActiveTab('orders')}
            >
              <ClipboardList size={15} />
              My Orders
            </button>
          )}

          {user && user.role === 'admin' && (
            <button 
              className={`btn ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ 
                padding: '8px 16px', 
                fontSize: '14px', 
                borderRadius: '8px',
                border: activeTab !== 'admin' ? '1px dashed var(--color-secondary)' : 'none'
              }}
              onClick={() => setActiveTab('admin')}
            >
              <Shield size={15} />
              Admin Panel
            </button>
          )}
        </nav>

        {/* Auth / Cart controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Cart Button */}
          <button 
            className="btn btn-secondary" 
            onClick={onCartToggle}
            style={{ 
              position: 'relative', 
              padding: '10px', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: cartCount > 0 ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid var(--border-color)'
            }}
          >
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                color: '#fff',
                fontSize: '10px',
                fontWeight: 'bold',
                minWidth: '18px',
                height: '18px',
                borderRadius: '9px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 4px',
                boxShadow: '0 0 8px rgba(99, 102, 241, 0.6)'
              }}>
                {cartCount}
              </span>
            )}
          </button>

          {/* User Section */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>{user.username}</span>
                <span style={{ 
                  fontSize: '10px', 
                  color: user.role === 'admin' ? '#c084fc' : 'var(--text-muted)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {user.role}
                </span>
              </div>
              
              <button 
                className="btn btn-danger" 
                onClick={onLogout}
                style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '13px' }}
                title="Log out"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          ) : (
            <button 
              className="btn btn-primary" 
              onClick={onAuthClick}
              style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '14px' }}
            >
              <LogIn size={15} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
