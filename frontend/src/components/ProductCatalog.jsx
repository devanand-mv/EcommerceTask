import React, { useState, useMemo } from 'react';
import { Search, Plus, ShoppingCart, SlidersHorizontal } from 'lucide-react';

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

const getCategoryColor = (category) => {
  const colors = {
    Electronics: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(168, 85, 247, 0.2))',
    Fashion: 'linear-gradient(135deg, rgba(244, 63, 94, 0.2), rgba(249, 115, 22, 0.2))',
    'Home Decor': 'linear-gradient(135deg, rgba(20, 184, 166, 0.2), rgba(16, 185, 129, 0.2))',
    Fitness: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(245, 158, 11, 0.2))'
  };
  return colors[category] || 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(168, 85, 247, 0.2))';
};

export default function ProductCatalog({ products, onAddToCart, loading }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Categories extraction
  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return ['All', ...Array.from(cats)];
  }, [products]);

  // Filter and Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter(product => {
        const matchesSearch = 
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return parseFloat(a.price) - parseFloat(b.price);
        if (sortBy === 'price-high') return parseFloat(b.price) - parseFloat(a.price);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.createdAt) - new Date(a.createdAt); // newest
      });
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px' }}>
      
      {/* Search and Filters Panel */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px' }}>
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '16px', 
          alignItems: 'center', 
          justifyContent: 'space-between' 
        }}>
          {/* Search Box */}
          <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '14px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: 'var(--text-muted)' 
              }} 
            />
            <input 
              type="text" 
              placeholder="Search catalog..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '44px' }}
            />
          </div>

          {/* Sorting controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SlidersHorizontal size={16} style={{ color: 'var(--text-muted)' }} />
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-select"
              style={{ width: '180px', padding: '10px 32px 10px 14px' }}
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Product Name</option>
            </select>
          </div>
        </div>

        {/* Category Filters */}
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '8px', 
          marginTop: '20px', 
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px'
        }}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className="btn"
              style={{
                padding: '6px 16px',
                fontSize: '13px',
                borderRadius: '8px',
                background: selectedCategory === category 
                  ? 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))' 
                  : 'rgba(255, 255, 255, 0.03)',
                border: selectedCategory === category 
                  ? 'none' 
                  : '1px solid var(--border-color)',
                color: '#fff'
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="glass-panel" style={{ 
              width: '280px', 
              height: '380px', 
              padding: '20px',
              animation: 'pulse 1.5s infinite ease-in-out'
            }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', height: '180px', borderRadius: '12px', marginBottom: '16px' }}></div>
              <div style={{ background: 'rgba(255,255,255,0.05)', height: '20px', borderRadius: '4px', marginBottom: '8px', width: '70%' }}></div>
              <div style={{ background: 'rgba(255,255,255,0.05)', height: '14px', borderRadius: '4px', marginBottom: '6px' }}></div>
              <div style={{ background: 'rgba(255,255,255,0.05)', height: '14px', borderRadius: '4px', marginBottom: '20px', width: '90%' }}></div>
              <div style={{ background: 'rgba(255,255,255,0.05)', height: '40px', borderRadius: '8px' }}></div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass-panel flex-center animate-slide-up" style={{ 
          flexDirection: 'column', 
          padding: '60px 40px', 
          textAlign: 'center' 
        }}>
          <span style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</span>
          <h3>No products match your query</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', maxWidth: '400px' }}>
            Try adjusting your search filters or check back later for new inventory.
          </p>
        </div>
      ) : (
        <div className="grid-container animate-slide-up">
          {filteredProducts.map(product => {
            const hasStock = product.stock > 0;
            return (
              <div key={product.id} className="glass-card" style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                padding: '20px',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {/* Badge Category */}
                <div style={{ position: 'absolute', top: '16px', left: '16px', zIndex: 2 }}>
                  <span style={{ 
                    fontSize: '11px', 
                    fontWeight: 'bold', 
                    background: 'rgba(0, 0, 0, 0.4)', 
                    padding: '4px 8px', 
                    borderRadius: '6px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(4px)'
                  }}>
                    {product.category}
                  </span>
                </div>

                {/* Product Graphic Container */}
                <div style={{ 
                  background: getCategoryColor(product.category),
                  height: '180px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '70px',
                  marginBottom: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.2)'
                }}>
                  {getProductIcon(product.image)}
                </div>

                {/* Product Meta */}
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px', height: '48px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {product.name}
                </h3>
                
                <p style={{ 
                  fontSize: '13px', 
                  color: 'var(--text-muted)', 
                  marginBottom: '16px',
                  height: '54px',
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical'
                }}>
                  {product.description}
                </p>

                {/* Price and Stock Row */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginTop: 'auto',
                  marginBottom: '18px'
                }}>
                  <span style={{ fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                    ${parseFloat(product.price).toFixed(2)}
                  </span>
                  
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: hasStock ? 'var(--color-success)' : 'var(--color-accent)'
                  }}>
                    {hasStock ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                </div>

                {/* Action button */}
                <button
                  onClick={() => onAddToCart(product)}
                  disabled={!hasStock}
                  className={`btn ${hasStock ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ 
                    width: '100%', 
                    opacity: hasStock ? 1 : 0.6,
                    cursor: hasStock ? 'pointer' : 'not-allowed'
                  }}
                >
                  {hasStock ? (
                    <>
                      <ShoppingCart size={15} />
                      Add to Cart
                    </>
                  ) : (
                    'Out of Stock'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
