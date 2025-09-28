import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { adminLogin, setAuthToken, adminListOrders, adminUpdateOrderStatus, adminCreateProduct, adminUpdateProduct, adminDeleteProduct } from '../../services/api';
import { fetchProducts } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AdminDashboard from '../../components/dashboard/AdminDashboard';

function AdminLogin({ onAuthed }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token } = await adminLogin(email, password);
      setAuthToken(token);
      // Extract user info from token
      const payload = JSON.parse(atob(token.split('.')[1]));
      const user = { id: payload.id, email: payload.email, role: payload.role };
      login(user, token);
      onAuthed(true);
    } catch (e) {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Admin Login</h1>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <form onSubmit={onSubmit} className="grid gap-3">
        <input className="border rounded px-3 py-2" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" className="border rounded px-3 py-2" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <button disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">Login</button>
      </form>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    adminListOrders().then(setOrders);
  }, []);
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Orders</h2>
      <div className="space-y-4">
        {orders.map(o => (
          <div key={o._id} className="bg-white p-4 rounded shadow">
            <div className="flex items-center justify-between">
              <p className="font-medium">{o.customerName} • {o.phone}</p>
              <select value={o.status} onChange={async (e) => {
                const updated = await adminUpdateOrderStatus(o._id, e.target.value);
                setOrders(prev => prev.map(x => x._id === o._id ? updated : x));
              }} className="border rounded px-2 py-1">
                {['Pending','Confirmed','Shipped','Delivered','Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <p className="text-sm text-gray-600 mt-1">{o.address}</p>
            <ul className="list-disc pl-5 mt-2 text-sm">
              {o.items.map(it => (
                <li key={it._id}>{it.product?.title} × {it.quantity} — ${it.priceAtOrder.toFixed(2)}</li>
              ))}
            </ul>
            <p className="mt-2 font-semibold">Total: ${o.totalAmount.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', price: '', imageUrl: '' });
  const [error, setError] = useState('');

  async function load() {
    try {
      setLoading(true);
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoading(false);
    }
  }
  
  useEffect(() => { load(); }, []);

  async function create() {
    try {
      setError('');
      
      // Validation
      if (!form.title.trim()) {
        setError('Title is required');
        return;
      }
      if (!form.description.trim()) {
        setError('Description is required');
        return;
      }
      if (!form.price || isNaN(parseFloat(form.price)) || parseFloat(form.price) <= 0) {
        setError('Valid price is required');
        return;
      }
      if (!form.imageUrl.trim()) {
        setError('Image URL is required');
        return;
      }

      const payload = { 
        ...form, 
        price: parseFloat(form.price),
        inStock: true
      };
      
      await adminCreateProduct(payload);
      setForm({ title: '', description: '', price: '', imageUrl: '' });
      await load();
    } catch (err) {
      console.error('Error creating product:', err);
      setError('Failed to create product. Please try again.');
    }
  }

  async function deleteProduct(id) {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await adminDeleteProduct(id);
        await load();
      } catch (err) {
        console.error('Error deleting product:', err);
        alert('Failed to delete product. Please try again.');
      }
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Product Management</h2>
        
        {/* Add Product Form */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Title *</label>
              <input 
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500 focus:border-pink-500" 
                placeholder="Enter product title" 
                value={form.title} 
                onChange={e => setForm({ ...form, title: e.target.value })} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
              <input 
                type="number"
                step="0.01"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500 focus:border-pink-500" 
                placeholder="0.00" 
                value={form.price} 
                onChange={e => setForm({ ...form, price: e.target.value })} 
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL *</label>
              <input 
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500 focus:border-pink-500" 
                placeholder="https://example.com/image.jpg" 
                value={form.imageUrl} 
                onChange={e => setForm({ ...form, imageUrl: e.target.value })} 
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea 
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500 focus:border-pink-500" 
                placeholder="Enter product description" 
                value={form.description} 
                onChange={e => setForm({ ...form, description: e.target.value })} 
              />
            </div>
            <div className="sm:col-span-2">
              <button 
                onClick={create} 
                disabled={loading}
                className="w-full px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 disabled:bg-gray-400 transition-colors duration-200"
              >
                {loading ? 'Creating...' : 'Create Product'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products List */}
      <div>
        <h3 className="text-lg font-semibold mb-4">All Products ({products.length})</h3>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No products found. Create your first product above.
          </div>
        ) : (
          <div className="grid gap-4">
            {products.map(p => (
              <div key={p._id} className="flex items-center justify-between bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center space-x-4">
                  <img src={p.imageUrl} alt={p.title} className="w-16 h-16 object-cover rounded-lg" />
                  <div>
                    <p className="font-semibold text-gray-900">{p.title}</p>
                    <p className="text-sm text-gray-600 mb-1">{p.description}</p>
                    <p className="text-lg font-bold text-pink-500">${p.price.toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={async () => {
                      const newTitle = prompt('New title', p.title);
                      if (newTitle && newTitle.trim()) {
                        try {
                          await adminUpdateProduct(p._id, { title: newTitle.trim() });
                          await load();
                        } catch (err) {
                          alert('Failed to update product. Please try again.');
                        }
                      }
                    }} 
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => deleteProduct(p._id)} 
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors duration-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Admin() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      setAuthed(true);
    } else {
      setAuthed(false);
    }
  }, [isAuthenticated, isAdmin]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
        </div>
      </div>
    );
  }

  if (!authed) return <AdminLogin onAuthed={setAuthed} />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex space-x-6 mb-8">
        <Link 
          to="/admin" 
          className="text-gray-700 hover:text-pink-500 transition-colors duration-200 font-medium px-3 py-2 rounded-lg hover:bg-gray-100"
        >
          Dashboard
        </Link>
        <Link 
          to="/admin/products" 
          className="text-gray-700 hover:text-pink-500 transition-colors duration-200 font-medium px-3 py-2 rounded-lg hover:bg-gray-100"
        >
          Products
        </Link>
        <Link 
          to="/admin/orders" 
          className="text-gray-700 hover:text-pink-500 transition-colors duration-200 font-medium px-3 py-2 rounded-lg hover:bg-gray-100"
        >
          Orders
        </Link>
      </nav>
      <Routes>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
      </Routes>
    </div>
  );
}
