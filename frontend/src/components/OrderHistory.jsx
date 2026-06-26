import React, { useState } from 'react';
import { Clock, Settings, Truck, CheckCircle, XCircle, ChevronDown, ChevronUp, MapPin, Phone } from 'lucide-react';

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

const stages = [
  { name: 'pending', label: 'Pending', icon: Clock },
  { name: 'processing', label: 'Processing', icon: Settings },
  { name: 'shipped', label: 'Shipped', icon: Truck },
  { name: 'delivered', label: 'Delivered', icon: CheckCircle }
];

export default function OrderHistory({ orders, loading }) {
  const [expandedOrders, setExpandedOrders] = useState({});

  const toggleExpand = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  if (loading) {
    return (
      <div className="glass-panel flex-center" style={{ padding: '40px', flexDirection: 'column' }}>
        <p>Loading your order history...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="glass-panel flex-center animate-slide-up" style={{ 
        flexDirection: 'column', 
        padding: '60px 40px', 
        textAlign: 'center' 
      }}>
        <span style={{ fontSize: '48px', marginBottom: '16px' }}>📦</span>
        <h3>No orders placed yet</h3>
        <p style={{ color: 'var(--text-muted)', marginTop: '8px', maxWidth: '400px' }}>
          Explore our product catalog and place your first order to track its progress here in real-time.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '60px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '10px' }}>Your Order History</h2>

      {orders.map(order => {
        const isExpanded = !!expandedOrders[order.id];
        const formattedDate = new Date(order.createdAt).toLocaleDateString(undefined, {
          year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        // Determine current status index
        const currentStageIndex = stages.findIndex(s => s.name === order.status);
        const isCancelled = order.status === 'cancelled';

        return (
          <div 
            key={order.id} 
            className="glass-panel" 
            style={{ 
              padding: '24px', 
              borderLeft: isCancelled 
                ? '4px solid var(--color-accent)' 
                : order.status === 'delivered' 
                  ? '4px solid var(--color-success)' 
                  : '4px solid var(--color-primary)' 
            }}
          >
            {/* Header Row */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '16px',
              marginBottom: '20px'
            }}>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>ORDER ID</span>
                <h4 style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'monospace', marginTop: '2px' }}>
                  #{order.id.substring(0, 8)}...
                </h4>
              </div>

              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>ORDER PLACED</span>
                <span style={{ fontSize: '14px', marginTop: '2px', display: 'block' }}>{formattedDate}</span>
              </div>

              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>TOTAL AMOUNT</span>
                <span style={{ fontSize: '16px', fontWeight: 800, marginTop: '2px', display: 'block', color: '#fff' }}>
                  ${parseFloat(order.totalAmount).toFixed(2)}
                </span>
              </div>

              <div>
                <span className={`badge badge-${order.status}`}>
                  {order.status}
                </span>
              </div>
            </div>

            {/* Visual Tracking Timeline */}
            {!isCancelled ? (
              <div style={{ 
                margin: '24px 0 32px 0', 
                padding: '0 10px'
              }}>
                {/* Horizontal Bar container */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  position: 'relative',
                  width: '100%' 
                }}>
                  {/* Background track line */}
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '5%',
                    right: '5%',
                    height: '4px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    zIndex: 1
                  }} />

                  {/* Active progress fill line */}
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '5%',
                    width: `${currentStageIndex * 30}%`, // 0 to 90%
                    height: '4px',
                    background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                    zIndex: 2,
                    boxShadow: '0 0 10px rgba(99, 102, 241, 0.5)',
                    transition: 'width 0.4s ease-out'
                  }} />

                  {/* Stages */}
                  {stages.map((stage, idx) => {
                    const StageIcon = stage.icon;
                    const isCompleted = idx <= currentStageIndex;
                    const isActive = idx === currentStageIndex;

                    return (
                      <div 
                        key={stage.name} 
                        style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          alignItems: 'center', 
                          zIndex: 3, 
                          width: '20%' 
                        }}
                      >
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: isCompleted 
                            ? 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))' 
                            : 'var(--bg-darker)',
                          border: isCompleted 
                            ? 'none' 
                            : '2px solid var(--border-color)',
                          color: isCompleted ? '#fff' : 'var(--text-muted)',
                          boxShadow: isActive ? '0 0 20px rgba(99, 102, 241, 0.6)' : 'none',
                          transform: isActive ? 'scale(1.15)' : 'scale(1)',
                          transition: 'all 0.3s ease-out'
                        }}>
                          <StageIcon size={18} />
                        </div>
                        <span style={{ 
                          fontSize: '13px', 
                          fontWeight: isActive ? 700 : 500, 
                          color: isActive ? '#fff' : 'var(--text-muted)',
                          marginTop: '10px',
                          textAlign: 'center'
                        }}>
                          {stage.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="glass-panel" style={{ 
                background: 'rgba(244, 63, 94, 0.04)', 
                border: '1px dashed rgba(244, 63, 94, 0.2)', 
                borderRadius: '12px', 
                padding: '16px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: '#fecdd3'
              }}>
                <XCircle size={20} />
                <div>
                  <h5 style={{ fontWeight: 700 }}>This order has been cancelled</h5>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    If you have questions regarding this refund or cancellation, please reach out to customer service.
                  </p>
                </div>
              </div>
            )}

            {/* Address Info & Expand Trigger */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  <MapPin size={14} />
                  <span>{order.shippingAddress}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  <Phone size={14} />
                  <span>{order.contactPhone}</span>
                </div>
              </div>

              <button 
                className="btn btn-secondary" 
                onClick={() => toggleExpand(order.id)}
                style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '13px' }}
              >
                {isExpanded ? (
                  <>Hide Items <ChevronUp size={14} /></>
                ) : (
                  <>Show Items ({order.items.length}) <ChevronDown size={14} /></>
                )}
              </button>
            </div>

            {/* Expandable Order Items List */}
            {isExpanded && (
              <div className="animate-slide-up" style={{ 
                marginTop: '20px', 
                borderTop: '1px dashed var(--border-color)', 
                paddingTop: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                {order.items.map(item => (
                  <div 
                    key={item.id} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      padding: '8px 0' 
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        fontSize: '20px',
                        background: 'rgba(255,255,255,0.03)',
                        width: '38px',
                        height: '38px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid var(--border-color)'
                      }}>
                        {getProductIcon(item.product?.image)}
                      </div>
                      <div>
                        <h5 style={{ fontSize: '14px', fontWeight: 600 }}>{item.product?.name || 'Unknown Product'}</h5>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Qty: {item.quantity}</span>
                      </div>
                    </div>
                    
                    <span style={{ fontSize: '14px', fontWeight: 600 }}>
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
