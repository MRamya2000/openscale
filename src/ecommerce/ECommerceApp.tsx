import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, TrendingUp, Search, Plus, Edit2, Trash2, X, Check, User, Store, Filter } from 'lucide-react';

// Types
interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  vendorId?: string;
  timestamp?: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface Order {
  id: number;
  items: CartItem[];
  total: number;
  timestamp: string;
}

interface Sale {
  productId: number;
  productTitle: string;
  quantity: number;
  price: number;
  total: number;
  timestamp: string;
}

interface ProductForm {
  title: string;
  description: string;
  price: string;
  category: string;
  image: string;
  vendorId?: string;
}

interface Notification {
  message: string;
  type: 'success' | 'error';
}

// Utility functions for localStorage
const storage = {
  getProducts: (): Product[] => JSON.parse(localStorage.getItem('products') || '[]'),
  setProducts: (products: Product[]) => localStorage.setItem('products', JSON.stringify(products)),
  getCart: (): CartItem[] => JSON.parse(localStorage.getItem('cart') || '[]'),
  setCart: (cart: CartItem[]) => localStorage.setItem('cart', JSON.stringify(cart)),
  getOrders: (): Order[] => JSON.parse(localStorage.getItem('orders') || '[]'),
  setOrders: (orders: Order[]) => localStorage.setItem('orders', JSON.stringify(orders)),
  getVendorSales: (): Sale[] => JSON.parse(localStorage.getItem('vendorSales') || '[]'),
  setVendorSales: (sales: Sale[]) => localStorage.setItem('vendorSales', JSON.stringify(sales)),
  getrole: (): 'vendor' | 'customer' => (localStorage.getItem('role') as 'vendor' | 'customer') || 'customer',
  setrole: (user: 'vendor' | 'customer') => localStorage.setItem('role', user)
};

export default function ECommerceApp({ role: initialRole }: { role: "vendor" | "customer" }){

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [vendorSales, setVendorSales] = useState<Sale[]>([]);
  const [role] = useState<'vendor' | 'customer'>(initialRole);



  const [activeTab, setActiveTab] = useState<string>('browse');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [priceRange] = useState<[number, number]>([0, 10000]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState<boolean>(false);
  const [notification, setNotification] = useState<Notification | null>(null);

  // Initial product form state
  const emptyProduct: ProductForm = {
    title: '',
    description: '',
    price: '',
    category: '',
    image: '',
    vendorId: 'vendor1'
  };

  const [productForm, setProductForm] = useState<ProductForm>(emptyProduct);

  // Load data from localStorage
  useEffect(() => {
    setProducts(storage.getProducts());
    setCart(storage.getCart());
    setOrders(storage.getOrders());
    setVendorSales(storage.getVendorSales());
    // setrole(storage.getrole());
  }, []);

  // Load sample data from URL
  const loadSampleData = async () => {
    try {
      const response = await fetch('https://fakestoreapi.com/products');
      const data = await response.json();
      const formattedProducts: Product[] = data.map((item: any) => ({
        id: Date.now() + Math.random(),
        title: item.title,
        description: item.description,
        price: item.price,
        category: item.category,
        image: item.image,
        vendorId: 'vendor1',
        timestamp: new Date().toISOString()
      }));
      setProducts(formattedProducts);
      storage.setProducts(formattedProducts);
      showNotification('Sample products loaded successfully!', 'success');
    } catch (error) {
      showNotification('Failed to load sample data', 'error');
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Vendor functions
  const addProduct = () => {
    if (!productForm.title || !productForm.price) {
      showNotification('Please fill in required fields', 'error');
      return;
    }

    const newProduct: Product = {
      ...productForm,
      id: Date.now(),
      price: parseFloat(productForm.price),
      timestamp: new Date().toISOString()
    };

    const updatedProducts = [...products, newProduct];
    setProducts(updatedProducts);
    storage.setProducts(updatedProducts);
    setProductForm(emptyProduct);
    setShowProductForm(false);
    showNotification('Product added successfully!', 'success');
  };

  const updateProduct = () => {
    if (!editingProduct) return;
    
    const updatedProducts = products.map(p => 
      p.id === editingProduct.id ? { ...productForm, id: editingProduct.id, price: parseFloat(productForm.price) } as Product : p
    );
    setProducts(updatedProducts);
    storage.setProducts(updatedProducts);
    setEditingProduct(null);
    setProductForm(emptyProduct);
    showNotification('Product updated successfully!', 'success');
  };

  const deleteProduct = (id: number) => {
    const updatedProducts = products.filter(p => p.id !== id);
    setProducts(updatedProducts);
    storage.setProducts(updatedProducts);
    showNotification('Product deleted successfully!', 'success');
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setProductForm({ ...product, price: product.price.toString() });
    setShowProductForm(true);
  };

  // Customer functions
  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.id === product.id);
    let updatedCart: CartItem[];
    
    if (existingItem) {
      updatedCart = cart.map(item =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updatedCart = [...cart, { ...product, quantity: 1 }];
    }
    
    setCart(updatedCart);
    storage.setCart(updatedCart);
    showNotification('Added to cart!', 'success');
  };

  const removeFromCart = (id: number) => {
    const updatedCart = cart.filter(item => item.id !== id);
    setCart(updatedCart);
    storage.setCart(updatedCart);
    showNotification('Removed from cart', 'success');
  };

  const updateQuantity = (id: number, change: number) => {
    const updatedCart = cart.map(item => {
      if (item.id === id) {
        const newQuantity = Math.max(1, item.quantity + change);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(item => item.quantity > 0);
    
    setCart(updatedCart);
    storage.setCart(updatedCart);
  };

  const checkout = () => {
    if (cart.length === 0) {
      showNotification('Cart is empty!', 'error');
      return;
    }

    const order: Order = {
      id: Date.now(),
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      timestamp: new Date().toISOString()
    };

    const updatedOrders = [...orders, order];
    setOrders(updatedOrders);
    storage.setOrders(updatedOrders);

    // Update vendor sales
    const salesUpdate: Sale[] = cart.map(item => ({
      productId: item.id,
      productTitle: item.title,
      quantity: item.quantity,
      price: item.price,
      total: item.price * item.quantity,
      timestamp: new Date().toISOString()
    }));

    const updatedSales = [...vendorSales, ...salesUpdate];
    setVendorSales(updatedSales);
    storage.setVendorSales(updatedSales);

    setCart([]);
    storage.setCart([]);
    setActiveTab('orders');
    showNotification('Order placed successfully!', 'success');
  };

  // Filter and search
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const categories = ['all', ...new Set(products.map(p => p.category))];
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: '"Outfit", sans-serif',
      padding: '20px'
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800&display=swap" rel="stylesheet" />
      
      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: notification.type === 'success' ? '#10b981' : '#ef4444',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease-out',
          fontWeight: '600'
        }}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div style={{
        background: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '24px',
        marginBottom: '24px',
        border: '1px solid rgba(255,255,255,0.2)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{
              fontSize: '42px',
              fontWeight: '800',
              color: 'white',
              margin: '0 0 8px 0',
              textShadow: '0 2px 10px rgba(0,0,0,0.2)',
              letterSpacing: '-0.02em'
            }}>
              {role === 'vendor' ? '🏪 Vendor Dashboard' : '🛍️ MarketPlace'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '16px' }}>
              {role === 'vendor' ? 'Manage your products and track sales' : 'Discover amazing products'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {role === 'customer' && (
              <div style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '12px 20px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'white',
                fontWeight: '700',
                fontSize: '18px'
              }}>
                <ShoppingCart size={24} />
                {cart.length}
              </div>
            )}
            
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '24px',
        flexWrap: 'wrap'
      }}>
        {role === 'vendor' ? (
          <>
            <TabButton active={activeTab === 'manage'} onClick={() => setActiveTab('manage')}>
              <Package size={20} /> Manage Products
            </TabButton>
            <TabButton active={activeTab === 'sales'} onClick={() => setActiveTab('sales')}>
              <TrendingUp size={20} /> Sales History
            </TabButton>
          </>
        ) : (
          <>
            <TabButton active={activeTab === 'browse'} onClick={() => setActiveTab('browse')}>
              <Search size={20} /> Browse
            </TabButton>
            <TabButton active={activeTab === 'cart'} onClick={() => setActiveTab('cart')}>
              <ShoppingCart size={20} /> Cart ({cart.length})
            </TabButton>
            <TabButton active={activeTab === 'orders'} onClick={() => setActiveTab('orders')}>
              <Package size={20} /> Orders
            </TabButton>
          </>
        )}
      </div>

      {/* Main Content */}
      <div style={{
        background: 'rgba(255,255,255,0.95)',
        borderRadius: '24px',
        padding: '32px',
        minHeight: '600px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)'
      }}>
        {/* Vendor: Manage Products */}
        {role === 'vendor' && activeTab === 'manage' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#1f2937', margin: 0 }}>
                Product Catalog
              </h2>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={loadSampleData}
                  style={{
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '15px'
                  }}
                >
                  Load Sample Data
                </button>
                <button
                  onClick={() => {
                    setShowProductForm(true);
                    setEditingProduct(null);
                    setProductForm(emptyProduct);
                  }}
                  style={{
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '15px'
                  }}
                >
                  <Plus size={20} /> Add Product
                </button>
              </div>
            </div>

            {showProductForm && (
              <div style={{
                background: '#f3f4f6',
                padding: '24px',
                borderRadius: '16px',
                marginBottom: '24px'
              }}>
                <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#1f2937' }}>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input
                    type="text"
                    placeholder="Product Title *"
                    value={productForm.title}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '15px',
                      fontFamily: 'inherit'
                    }}
                  />
                  <input
                    type="number"
                    placeholder="Price *"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '15px',
                      fontFamily: 'inherit'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '15px',
                      fontFamily: 'inherit'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '15px',
                      fontFamily: 'inherit'
                    }}
                  />
                  <textarea
                    placeholder="Description"
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '2px solid #e5e7eb',
                      fontSize: '15px',
                      gridColumn: '1 / -1',
                      minHeight: '100px',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  <button
                    onClick={editingProduct ? updateProduct : addProduct}
                    style={{
                      background: '#667eea',
                      color: 'white',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '15px'
                    }}
                  >
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                  <button
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProduct(null);
                      setProductForm(emptyProduct);
                    }}
                    style={{
                      background: '#6b7280',
                      color: 'white',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '15px'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {products.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onEdit={startEdit}
                  onDelete={deleteProduct}
                  isVendor={true}
                />
              ))}
            </div>

            {products.length === 0 && (
              <EmptyState 
                icon={<Package size={64} />}
                title="No products yet"
                description="Start by adding your first product or load sample data"
              />
            )}
          </div>
        )}

        {/* Vendor: Sales History */}
        {role === 'vendor' && activeTab === 'sales' && (
          <SalesHistory sales={vendorSales} />
        )}

        {/* Customer: Browse Products */}
        {role === 'customer' && activeTab === 'browse' && (
          <BrowseProducts
            products={filteredProducts}
            categories={categories}
            searchQuery={searchQuery}
            filterCategory={filterCategory}
            onSearchChange={setSearchQuery}
            onCategoryChange={setFilterCategory}
            onAddToCart={addToCart}
          />
        )}

        {/* Customer: Cart */}
        {role === 'customer' && activeTab === 'cart' && (
          <Cart
            cart={cart}
            cartTotal={cartTotal}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onCheckout={checkout}
            onBrowse={() => setActiveTab('browse')}
          />
        )}

        {/* Customer: Orders */}
        {role === 'customer' && activeTab === 'orders' && (
          <Orders orders={orders} onBrowse={() => setActiveTab('browse')} />
        )}
      </div>

      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
}

// Component: TabButton
interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.2)',
        color: active ? '#667eea' : 'white',
        border: active ? 'none' : '1px solid rgba(255,255,255,0.3)',
        padding: '14px 24px',
        borderRadius: '16px',
        cursor: 'pointer',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '15px',
        transition: 'all 0.2s',
        backdropFilter: active ? 'none' : 'blur(10px)'
      }}
      onMouseOver={(e) => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
        }
      }}
      onMouseOut={(e) => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
        }
      }}
    >
      {children}
    </button>
  );
}

// Component: ProductCard
interface ProductCardProps {
  product: Product;
  onEdit?: (product: Product) => void;
  onDelete?: (id: number) => void;
  onAddToCart?: (product: Product) => void;
  isVendor?: boolean;
}

function ProductCard({ product, onEdit, onDelete, onAddToCart, isVendor }: ProductCardProps) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
      transition: 'transform 0.2s, box-shadow 0.2s'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    }}>
      {product.image && (
        <div style={{
          height: '200px',
          background: '#f9fafb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          <img src={product.image} alt={product.title} style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain'
          }} />
        </div>
      )}
      <div style={{ padding: '16px' }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '700',
          marginBottom: '8px',
          color: '#1f2937',
          lineHeight: '1.3'
        }}>
          {product.title}
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          marginBottom: '12px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {product.description}
        </p>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px'
        }}>
          <span style={{
            fontSize: '24px',
            fontWeight: '800',
            color: '#667eea'
          }}>
            ${product.price.toFixed(2)}
          </span>
          <span style={{
            background: '#e0e7ff',
            color: '#667eea',
            padding: '4px 12px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            {product.category}
          </span>
        </div>
        {isVendor ? (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => onEdit && onEdit(product)}
              style={{
                flex: 1,
                background: '#10b981',
                color: 'white',
                border: 'none',
                padding: '10px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '14px'
              }}
            >
              <Edit2 size={16} /> Edit
            </button>
            <button
              onClick={() => onDelete && onDelete(product.id)}
              style={{
                flex: 1,
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '10px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '14px'
              }}
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        ) : (
          <button
            onClick={() => onAddToCart && onAddToCart(product)}
            style={{
              width: '100%',
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '12px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '15px',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#5568d3')}
            onMouseOut={(e) => (e.currentTarget.style.background = '#667eea')}
          >
            <ShoppingCart size={18} /> Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}

// Component: EmptyState
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div style={{
      textAlign: 'center',
      padding: '80px 20px',
      color: '#6b7280'
    }}>
      <div style={{ marginBottom: '16px', opacity: 0.3 }}>{icon}</div>
      <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>{title}</h3>
      <p style={{ fontSize: '16px', marginBottom: action ? '20px' : 0 }}>{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          style={{
            background: '#667eea',
            color: 'white',
            border: 'none',
            padding: '14px 28px',
            borderRadius: '12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '16px'
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// Component: SalesHistory
interface SalesHistoryProps {
  sales: Sale[];
}

function SalesHistory({ sales }: SalesHistoryProps) {
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);

  return (
    <div>
      <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#1f2937', marginBottom: '24px' }}>
        Sales History
      </h2>
      
      {sales.length > 0 ? (
        <>
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '24px',
            borderRadius: '16px',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Total Revenue</h3>
            <div style={{ fontSize: '48px', fontWeight: '800' }}>
              ${totalRevenue.toFixed(2)}
            </div>
            <p style={{ opacity: 0.9, marginTop: '8px' }}>
              {sales.length} transactions completed
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {sales.map((sale, index) => (
              <div key={index} style={{
                background: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '4px' }}>
                    {sale.productTitle}
                  </h4>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>
                    {new Date(sale.timestamp).toLocaleString()}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>
                    Quantity: {sale.quantity}
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#667eea' }}>
                    ${sale.total.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={<TrendingUp size={64} />}
          title="No sales yet"
          description="Your sales will appear here once customers make purchases"
        />
      )}
    </div>
  );
}

// Component: BrowseProducts
interface BrowseProductsProps {
  products: Product[];
  categories: string[];
  searchQuery: string;
  filterCategory: string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
  onAddToCart: (product: Product) => void;
}

function BrowseProducts({ 
  products, 
  categories, 
  searchQuery, 
  filterCategory, 
  onSearchChange, 
  onCategoryChange,
  onAddToCart 
}: BrowseProductsProps) {
  return (
    <div>
      <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#1f2937', marginBottom: '20px' }}>
        Discover Products
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '12px', marginBottom: '20px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#9ca3af'
          }} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              width: '90%',
              padding: '14px 16px 14px 48px',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              fontSize: '15px',
              fontFamily: 'inherit'
            }}
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          style={{
            padding: '14px 16px',
            borderRadius: '12px',
            border: '2px solid #e5e7eb',
            fontSize: '15px',
            fontFamily: 'inherit',
            cursor: 'pointer',
            background: 'white'
          }}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {products.map(product => (
          <ProductCard 
            key={product.id} 
            product={product} 
            onAddToCart={onAddToCart}
            isVendor={false}
          />
        ))}
      </div>

      {products.length === 0 && (
        <EmptyState
          icon={<Search size={64} />}
          title="No products found"
          description="Try adjusting your search or filters"
        />
      )}
    </div>
  );
}

// Component: Cart
interface CartProps {
  cart: CartItem[];
  cartTotal: number;
  onUpdateQuantity: (id: number, change: number) => void;
  onRemove: (id: number) => void;
  onCheckout: () => void;
  onBrowse: () => void;
}

function Cart({ cart, cartTotal, onUpdateQuantity, onRemove, onCheckout, onBrowse }: CartProps) {
  return (
    <div>
      <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#1f2937', marginBottom: '24px' }}>
        Shopping Cart
      </h2>

      {cart.length > 0 ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            {cart.map(item => (
              <div key={item.id} style={{
                background: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                gap: '20px',
                alignItems: 'center'
              }}>
                {item.image && (
                  <div style={{
                    width: '100px',
                    height: '100px',
                    background: '#f9fafb',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    overflow: 'hidden'
                  }}>
                    <img src={item.image} alt={item.title} style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }} />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937', marginBottom: '4px' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
                    ${item.price.toFixed(2)} each
                  </p>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        background: '#e5e7eb',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '700',
                        fontSize: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      -
                    </button>
                    <span style={{
                      padding: '8px 16px',
                      background: '#f3f4f6',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '16px'
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        background: '#e5e7eb',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '700',
                        fontSize: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#667eea', marginBottom: '8px' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                  <button
                    onClick={() => onRemove(item.id)}
                    style={{
                      background: '#fee2e2',
                      color: '#ef4444',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <X size={16} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '24px',
            borderRadius: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: '18px', opacity: 0.9, marginBottom: '4px' }}>Total Amount</div>
              <div style={{ fontSize: '42px', fontWeight: '800' }}>
                ${cartTotal.toFixed(2)}
              </div>
            </div>
            <button
              onClick={onCheckout}
              style={{
                background: 'white',
                color: '#667eea',
                border: 'none',
                padding: '16px 32px',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'transform 0.2s'
              }}
              onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <Check size={24} /> Checkout
            </button>
          </div>
        </>
      ) : (
        <EmptyState
          icon={<ShoppingCart size={64} />}
          title="Your cart is empty"
          description="Browse products to add items to your cart"
          action={{ label: 'Start Shopping', onClick: onBrowse }}
        />
      )}
    </div>
  );
}

// Component: Orders
interface OrdersProps {
  orders: Order[];
  onBrowse: () => void;
}

function Orders({ orders, onBrowse }: OrdersProps) {
  return (
    <div>
      <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#1f2937', marginBottom: '24px' }}>
        Order History
      </h2>

      {orders.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map(order => (
            <div key={order.id} style={{
              background: 'white',
              border: '2px solid #e5e7eb',
              borderRadius: '16px',
              padding: '24px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'start',
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: '2px solid #f3f4f6'
              }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1f2937', marginBottom: '4px' }}>
                    Order #{order.id}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>
                    {new Date(order.timestamp).toLocaleString()}
                  </p>
                </div>
                <div style={{
                  background: '#dcfce7',
                  color: '#16a34a',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontWeight: '700',
                  fontSize: '14px'
                }}>
                  Completed
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {order.items.map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    background: '#f9fafb',
                    borderRadius: '10px'
                  }}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#1f2937', marginBottom: '2px' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>
                        Quantity: {item.quantity} × ${item.price.toFixed(2)}
                      </div>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: '#667eea' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                background: '#f3f4f6',
                borderRadius: '10px'
              }}>
                <span style={{ fontSize: '18px', fontWeight: '700', color: '#1f2937' }}>
                  Total Amount
                </span>
                <span style={{ fontSize: '28px', fontWeight: '800', color: '#667eea' }}>
                  ${order.total.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Package size={64} />}
          title="No orders yet"
          description="Your order history will appear here"
          action={{ label: 'Start Shopping', onClick: onBrowse }}
        />
      )}
    </div>
  );
}