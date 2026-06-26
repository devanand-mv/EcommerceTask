import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProductCatalog from './components/ProductCatalog';
import Cart from './components/Cart';
import OrderHistory from './components/OrderHistory';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';

const API_BASE = 'http://localhost:5000';

export default function App() {
  // Authentication & Navigation
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('ecommerce_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeTab, setActiveTab] = useState('catalog');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Cart Drawer
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('ecommerce_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Catalog & Orders Data
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dbInfo, setDbInfo] = useState(null);
  
  // Loaders
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState(null);

  // Save Cart to LocalStorage
  useEffect(() => {
    localStorage.setItem('ecommerce_cart', JSON.stringify(cart));
  }, [cart]);

  // Toast Timer helper
  const showToast = (text, type = 'success') => {
    setToast({ text, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Fetch initial catalog data and db health info
  useEffect(() => {
    fetchProducts();
    fetchDbInfo();
  }, []);

  // Fetch orders when user changes or on tab change
  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const token = localStorage.getItem('ecommerce_token');
      const res = await fetch(`${API_BASE}/api/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchDbInfo = async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (res.ok) {
        const data = await res.json();
        setDbInfo(data);
      }
    } catch (err) {
      console.warn('Backend server connection not yet online.');
    }
  };

  // Cart operations
  const handleAddToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      
      // Stock safety check
      const currentQty = existing ? existing.quantity : 0;
      if (currentQty >= product.stock) {
        showToast(`Cannot add more: only ${product.stock} items available in stock.`, 'error');
        return prevCart;
      }

      showToast(`Added "${product.name}" to cart.`);
      if (existing) {
        return prevCart.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }

    // Stock verification check
    const product = products.find(p => p.id === productId);
    if (product && quantity > product.stock) {
      showToast(`Cannot adjust quantity: only ${product.stock} items are in stock.`, 'error');
      return;
    }

    setCart(prevCart => prevCart.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ));
  };

  const handleRemoveCartItem = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
    showToast('Item removed from cart.', 'info');
  };

  // Checkout operation
  const handleCheckout = async (orderData) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Checkout failed');

      // Success
      setCart([]);
      fetchProducts(); // Refresh stocks
      fetchOrders(); // Refresh user orders
      showToast('Order placed successfully! Tracking active.', 'success');
      setActiveTab('orders');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  // Authentication operations
  const handleLogout = () => {
    localStorage.removeItem('ecommerce_token');
    localStorage.removeItem('ecommerce_user');
    setUser(null);
    setActiveTab('catalog');
    showToast('Logged out successfully.', 'info');
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    fetchDbInfo(); // Fetch db info if server was down previously
    showToast(`Welcome back, ${userData.username}!`);
  };

  // Admin CRUD Product operations
  const handleCreateProduct = async (productData) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const res = await fetch(`${API_BASE}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create product');

      fetchProducts();
      showToast(`Product "${productData.name}" added to catalog.`);
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const handleUpdateProduct = async (id, productData) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update product');

      fetchProducts();
      showToast(`Product "${productData.name}" updated.`);
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete product');

      fetchProducts();
      // Remove from cart if deleted product was there
      setCart(prev => prev.filter(item => item.id !== id));
      showToast('Product removed from catalog.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Admin Order Status operation
  const handleUpdateOrderStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const res = await fetch(`${API_BASE}/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status');

      fetchOrders();
      showToast(`Order status updated to "${newStatus}".`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header component */}
      <Header 
        user={user}
        onLogout={handleLogout}
        onAuthClick={() => setIsAuthOpen(true)}
        onCartToggle={() => setIsCartOpen(true)}
        cartCount={cartCount}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Views */}
      <main style={{ flex: 1, position: 'relative' }}>
        {activeTab === 'catalog' && (
          <ProductCatalog 
            products={products}
            onAddToCart={handleAddToCart}
            loading={loadingProducts}
          />
        )}

        {activeTab === 'orders' && user && (
          <OrderHistory 
            orders={orders}
            loading={loadingOrders}
          />
        )}

        {activeTab === 'admin' && user && user.role === 'admin' && (
          <AdminPanel 
            products={products}
            orders={orders}
            dbInfo={dbInfo}
            onCreateProduct={handleCreateProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{ 
        textAlign: 'center', 
        padding: '30px 0', 
        fontSize: '13px', 
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border-color)',
        marginTop: 'auto'
      }}>
        © 2026 NebulaStore. Built with React & Node.js using dynamic SQLite/MySQL Sequelize database sync.
      </footer>

      {/* Slide-out Cart Drawer */}
      <Cart 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        user={user}
        onCheckout={handleCheckout}
        onAuthClick={() => setIsAuthOpen(true)}
      />

      {/* Auth Modal overlay */}
      <AuthModal 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Custom Toast Notification */}
      {toast && (
        <div className={`notification-toast ${toast.type}`}>
          <span>
            {toast.type === 'success' && '✅'}
            {toast.type === 'error' && '❌'}
            {toast.type === 'info' && 'ℹ️'}
          </span>
          <span style={{ fontSize: '14px', fontWeight: 500 }}>{toast.text}</span>
        </div>
      )}

    </div>
  );
}
