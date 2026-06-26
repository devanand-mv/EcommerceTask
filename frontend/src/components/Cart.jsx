import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, CreditCard, LogIn } from 'lucide-react';

const getProductIcon = (image) => {
  const icons = {
    headphones: '🎧',
    smartwatch: '⌚',
    projector: '📽️',
    backpack: '🎒',
    watch: '⌚',
    chair: '🪑',
    vase: '🏺',
    kettlebell: '🏋️'
  };
  return icons[image] || '📦';
};

export default function Cart({ 
  isOpen, 
  onClose, 
  cartItems, 
  onUpdateQuantity, 
  onRemoveItem, 
  user, 
  onCheckout, 
  onAuthClick 
}) {
  const [shippingAddress, setShippingAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmitCheckout = async (e) => {
    e.preventDefault();
    if (!shippingAddress.trim() || !contactPhone.trim()) {
      setErrorMsg('Please fill in all checkout fields.');
      return;
    }
    setErrorMsg('');
    setCheckingOut(true);
    try {
      const success = await onCheckout({
        items: cartItems.map(item => ({ productId: item.id, quantity: item.quantity })),
        shippingAddress,
        contactPhone
      });
      if (success) {
        setShippingAddress('');
        setContactPhone('');
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Checkout failed');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'flex-end',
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
          background: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Drawer */}
      <div 
        className="glass-panel animate-slide-left"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '450px',
          height: '100%',
          borderTopLeftRadius: '24px',
          borderBottomLeftRadius: '24px',
          borderTopRightRadius: '0px',
          borderBottomRightRadius: '0px',
          borderLeft: '1px solid var(--border-color)',
          borderRight: 'none',
          boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px',
          background: 'rgba(10, 15, 30, 0.95)'
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Your Cart</h2>
          <button 
            className="btn btn-secondary" 
            onClick={onClose}
            style={{ padding: '8px', borderRadius: '50%', display: 'flex' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Content */}
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: '20px', paddingRight: '4px' }}>
          {cartItems.length === 0 ? (
            <div className="flex-center" style={{ flexDirection: 'column', height: '100%', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '48px', marginBottom: '16px' }}>🛒</span>
              <p>Your cart is empty.</p>
              <button 
                className="btn btn-primary" 
                onClick={onClose}
                style={{ marginTop: '16px', fontSize: '13px' }}
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {cartItems.map(item => (
                <div 
                  key={item.id} 
                  className="glass-panel" 
                  style={{ 
                    display: 'flex', 
                    gap: '14px', 
                    padding: '12px', 
                    alignItems: 'center',
                    background: 'rgba(255, 255, 255, 0.02)'
                  }}
                >
                  {/* Item Image */}
                  <div style={{
                    fontSize: '28px',
                    background: 'rgba(255,255,255,0.05)',
                    width: '50px',
                    height: '50px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {getProductIcon(item.image)}
                  </div>

                  {/* Item Meta */}
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>{item.name}</h4>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      ${parseFloat(item.price).toFixed(2)} each
                    </span>
                  </div>

                  {/* Quantity Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px' }}>
                    <button 
                      onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: '2px' }}
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '13px', fontWeight: 'bold', width: '20px', textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: '2px' }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Delete Button */}
                  <button 
                    onClick={() => onRemoveItem(item.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer', padding: '4px' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout Section */}
        {cartItems.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '16px', fontWeight: 700 }}>
              <span>Total Amount:</span>
              <span style={{ fontSize: '20px', color: '#fff' }}>${total.toFixed(2)}</span>
            </div>

            {/* Check if user is logged in */}
            {user ? (
              <form onSubmit={handleSubmitCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ margin: 0 }} className="form-group">
                  <input 
                    type="text" 
                    placeholder="Shipping Address" 
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="form-input"
                    required
                    style={{ padding: '10px 14px', fontSize: '14px' }}
                  />
                </div>
                <div style={{ margin: 0 }} className="form-group">
                  <input 
                    type="tel" 
                    placeholder="Contact Phone Number" 
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="form-input"
                    required
                    style={{ padding: '10px 14px', fontSize: '14px' }}
                  />
                </div>

                {errorMsg && (
                  <span style={{ fontSize: '13px', color: 'var(--color-accent)' }}>
                    {errorMsg}
                  </span>
                )}

                <button 
                  type="submit" 
                  disabled={checkingOut}
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '4px' }}
                >
                  <CreditCard size={16} />
                  {checkingOut ? 'Placing Order...' : 'Place Order'}
                </button>
              </form>
            ) : (
              <div style={{ 
                background: 'rgba(245, 158, 11, 0.05)', 
                border: '1px solid rgba(245, 158, 11, 0.2)', 
                borderRadius: '12px', 
                padding: '16px',
                textAlign: 'center'
              }}>
                <p style={{ fontSize: '13px', color: '#fcd34d', marginBottom: '12px' }}>
                  You must be logged in to check out and track your order.
                </p>
                <button 
                  className="btn btn-primary" 
                  onClick={() => {
                    onClose();
                    onAuthClick();
                  }}
                  style={{ fontSize: '13px', padding: '8px 16px', width: '100%' }}
                >
                  <LogIn size={14} />
                  Sign In to Check Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
