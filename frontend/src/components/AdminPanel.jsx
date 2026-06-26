import React, { useState } from 'react';
import { Plus, Edit2, Trash2, ArrowUpRight, ShoppingBag, ClipboardList, Database, Save, X } from 'lucide-react';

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

export default function AdminPanel({ 
  products, 
  orders, 
  dbInfo, 
  onCreateProduct, 
  onUpdateProduct, 
  onDeleteProduct, 
  onUpdateOrderStatus 
}) {
  const [activeSubTab, setActiveSubTab] = useState('products');
  
  // Product Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [currentProductId, setCurrentProductId] = useState(null);
  
  // Product Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('headphones');
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState(10);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const openCreateModal = () => {
    setModalMode('create');
    setName('');
    setDescription('');
    setPrice('');
    setImage('headphones');
    setCategory('Electronics');
    setStock(10);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setModalMode('edit');
    setCurrentProductId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    setImage(product.image);
    setCategory(product.category);
    setStock(product.stock);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !price || !category.trim()) {
      setFormError('Please fill in all fields.');
      return;
    }
    if (parseFloat(price) < 0 || parseInt(stock) < 0) {
      setFormError('Price and Stock cannot be negative values.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const productData = {
        name,
        description,
        price: parseFloat(price),
        image,
        category,
        stock: parseInt(stock)
      };

      let success;
      if (modalMode === 'create') {
        success = await onCreateProduct(productData);
      } else {
        success = await onUpdateProduct(currentProductId, productData);
      }

      if (success) {
        setIsModalOpen(false);
      }
    } catch (err) {
      setFormError(err.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      await onDeleteProduct(productId);
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px' }}>
      
      {/* Admin Dashboard Stats & DB Status */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        flexWrap: 'wrap', 
        gap: '16px',
        marginBottom: '30px' 
      }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Admin Console</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '2px' }}>
            Manage inventory catalog listings and customer fulfillment logs.
          </p>
        </div>

        {/* Database info badge */}
        <div className="glass-panel" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          padding: '8px 16px',
          borderRadius: '10px',
          background: 'rgba(99, 102, 241, 0.05)',
          border: '1px solid rgba(99, 102, 241, 0.15)'
        }}>
          <Database size={15} style={{ color: 'var(--color-primary)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Database Type:</span>
          <span style={{ 
            fontSize: '12px', 
            fontWeight: 700, 
            color: '#fff',
            textTransform: 'uppercase',
            letterSpacing: '0.5px' 
          }}>
            {dbInfo?.database || 'SQLite'} ({dbInfo?.dialect || 'sqlite'})
          </span>
        </div>
      </div>

      {/* Sub Tabs Navigation */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '24px',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '12px' 
      }}>
        <button
          onClick={() => setActiveSubTab('products')}
          className={`btn ${activeSubTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px' }}
        >
          <ShoppingBag size={14} />
          Products Catalog ({products.length})
        </button>

        <button
          onClick={() => setActiveSubTab('orders')}
          className={`btn ${activeSubTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px' }}
        >
          <ClipboardList size={14} />
          Fulfillment Orders ({orders.length})
        </button>
      </div>

      {/* SUBTAB: PRODUCTS */}
      {activeSubTab === 'products' && (
        <div className="animate-slide-up">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={16} />
              Add New Product
            </button>
          </div>

          <div className="custom-table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '24px' }}>{getProductIcon(product.image)}</span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{product.name}</div>
                          <div style={{ 
                            fontSize: '11px', 
                            color: 'var(--text-muted)', 
                            maxWidth: '300px', 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {product.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge btn-secondary" style={{ padding: '2px 8px', fontSize: '11px' }}>{product.category}</span></td>
                    <td style={{ fontWeight: 700 }}>${parseFloat(product.price).toFixed(2)}</td>
                    <td style={{ 
                      fontWeight: 600, 
                      color: product.stock === 0 ? 'var(--color-accent)' : product.stock < 5 ? 'var(--color-warning)' : 'inherit' 
                    }}>
                      {product.stock} units
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button 
                          className="btn btn-secondary" 
                          onClick={() => openEditModal(product)}
                          style={{ padding: '6px 10px', borderRadius: '6px' }}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button 
                          className="btn btn-danger" 
                          onClick={() => handleDelete(product.id)}
                          style={{ padding: '6px 10px', borderRadius: '6px' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB: ORDERS */}
      {activeSubTab === 'orders' && (
        <div className="animate-slide-up">
          <div className="custom-table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Order Info</th>
                  <th>Customer</th>
                  <th>Shipping Address</th>
                  <th>Price</th>
                  <th>Fulfillment Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No orders placed in system yet.
                    </td>
                  </tr>
                ) : (
                  orders.map(order => (
                    <tr key={order.id}>
                      <td>
                        <div>
                          <div style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>
                            #{order.id.substring(0, 8)}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{order.user?.username || 'Guest'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{order.user?.email || 'N/A'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '13px' }}>{order.shippingAddress}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Tel: {order.contactPhone}</div>
                      </td>
                      <td style={{ fontWeight: 700, color: '#fff' }}>
                        ${parseFloat(order.totalAmount).toFixed(2)}
                      </td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                          className={`form-select badge-${order.status}`}
                          style={{ 
                            padding: '6px 28px 6px 12px', 
                            fontSize: '12px', 
                            fontWeight: 'bold',
                            borderRadius: '8px',
                            width: '140px',
                            cursor: 'pointer',
                            textTransform: 'capitalize'
                          }}
                        >
                          <option value="pending" style={{ background: '#0f172a', color: '#fff' }}>Pending</option>
                          <option value="processing" style={{ background: '#0f172a', color: '#fff' }}>Processing</option>
                          <option value="shipped" style={{ background: '#0f172a', color: '#fff' }}>Shipped</option>
                          <option value="delivered" style={{ background: '#0f172a', color: '#fff' }}>Delivered</option>
                          <option value="cancelled" style={{ background: '#0f172a', color: '#fff' }}>Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DIALOG MODAL FOR PRODUCT CREATE/EDIT */}
      {isModalOpen && (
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
            onClick={() => setIsModalOpen(false)}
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

          {/* Form Panel */}
          <div 
            className="glass-panel animate-slide-up"
            style={{
              position: 'relative',
              width: '90%',
              maxWidth: '500px',
              padding: '30px',
              background: 'rgba(15, 23, 42, 0.95)',
              boxShadow: 'var(--shadow-lg)'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800 }}>
                {modalMode === 'create' ? 'Add Catalog Product' : 'Modify Product'}
              </h3>
              <button 
                className="btn btn-secondary" 
                onClick={() => setIsModalOpen(false)}
                style={{ padding: '6px', borderRadius: '50%', display: 'flex' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Product Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="form-input" 
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)} 
                    className="form-input" 
                    required 
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Stock Level</label>
                  <input 
                    type="number" 
                    value={stock} 
                    onChange={(e) => setStock(e.target.value)} 
                    className="form-input" 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Category</label>
                  <select 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)} 
                    className="form-select"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home Decor">Home Decor</option>
                    <option value="Fitness">Fitness</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Product Icon</label>
                  <select 
                    value={image} 
                    onChange={(e) => setImage(e.target.value)} 
                    className="form-select"
                  >
                    <option value="headphones">🎧 Headphones</option>
                    <option value="smartwatch">⌚ Smartwatch</option>
                    <option value="projector">📽️ Projector</option>
                    <option value="backpack">🎒 Backpack</option>
                    <option value="watch">⌚ Dress Watch</option>
                    <option value="chair">🪑 Office Chair</option>
                    <option value="vase">🏺 Ceramic Vase</option>
                    <option value="kettlebell">🏋️ Kettlebell</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Description Details</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  className="form-input" 
                  rows="3"
                  style={{ resize: 'none' }}
                  required 
                />
              </div>

              {formError && (
                <div style={{ fontSize: '13px', color: 'var(--color-accent)' }}>
                  {formError}
                </div>
              )}

              <button 
                type="submit" 
                disabled={submitting} 
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '10px' }}
              >
                <Save size={16} />
                {submitting ? 'Saving changes...' : 'Save Product'}
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
