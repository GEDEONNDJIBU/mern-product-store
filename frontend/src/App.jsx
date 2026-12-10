import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const API = import.meta.env.DEV
  ? 'http://localhost:5000/api/products'
  : '/api/products';

  const fetchProducts = async () => {
    try {
      const response = await fetch(API);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error('Unable to load products');
      }

      setProducts(result.data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setName('');
    setPrice('');
    setImage('');
    setEditingId(null);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            price: Number(price),
            image
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to save product'
        );
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const editProduct = (product) => {
    setEditingId(product._id);
    setName(product.name);
    setPrice(product.price);
    setImage(product.image);
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) {
      return;
    }

    setError('');

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to delete product'
        );
      }

      if (editingId === id) {
        resetForm();
      }

      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="store">
      <h1>Product Store</h1>
      <p>Welcome to my MERN Product Store.</p>
      <a href="https://gedeonndjibu.github.io/web215/" className="back-home">Backt to WEB215</a>

      <h2>
        {editingId ? 'Edit Product' : 'Create a Product'}
      </h2>

      <form onSubmit={saveProduct}>
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          min="0"
          step="0.01"
          required
        />

        <input
          type="url"
          placeholder="Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          required
        />

        <button type="submit">
          {editingId ? 'Save Changes' : 'Add Product'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h2>Available Products</h2>

      {products.length === 0 && (
        <p>No products available.</p>
      )}

      <div className="product-grid">
        {products.map((product) => (
          <div className="product-card" key={product._id}>
            <img
              src={product.image}
              alt={product.name}
              width="150"
            />

            <h3>{product.name}</h3>

            <p>${Number(product.price).toFixed(2)}</p>

            <button onClick={() => editProduct(product)}>
              Edit
            </button>

            <button
              onClick={() => deleteProduct(product._id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;

