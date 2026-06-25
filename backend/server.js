const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
  {
    id: 1,
    name: 'Canvas Tote Bag',
    price: 29.99,
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80',
    description: 'A durable cotton tote bag for everyday carry.',
    inventory: 24
  },
  {
    id: 2,
    name: 'Wireless Headphones',
    price: 99.99,
    image: 'https://images.unsplash.com/photo-1518444026304-ec54dd1f8f50?auto=format&fit=crop&w=900&q=80',
    description: 'Rich, immersive sound with long battery life.',
    inventory: 14
  },
  {
    id: 3,
    name: 'Travel Mug',
    price: 19.99,
    image: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=900&q=80',
    description: 'Insulated mug keeps drinks hot or cold on the go.',
    inventory: 34
  },
  {
    id: 4,
    name: 'Desk Plant Kit',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
    description: 'Everything you need to grow a small succulent garden.',
    inventory: 12
  },
  {
    id: 5,
    name: 'Smart Notebook',
    price: 39.99,
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    description: 'Reusable notebook with pages that can be digitized.',
    inventory: 28
  }
];

const orders = [];

const paymentMethods = [
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'cash', label: 'Cash on Delivery' }
];

const nextProductId = () => products.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find((item) => item.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const { name, price, image, description, inventory } = req.body;
  if (!name || !price || !image || !description) {
    return res.status(400).json({ error: 'Missing product fields' });
  }

  const newProduct = {
    id: nextProductId(),
    name,
    price: Number(price),
    image,
    description,
    inventory: Number(inventory) || 0
  };

  products.push(newProduct);
  res.status(201).json({ message: 'Product added', product: newProduct });
});

app.delete('/api/products/:id', (req, res) => {
  const productId = Number(req.params.id);
  const index = products.findIndex((item) => item.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  products.splice(index, 1);
  res.json({ message: 'Product removed' });
});

app.get('/api/payment-methods', (req, res) => {
  res.json(paymentMethods);
});

app.post('/api/orders', (req, res) => {
  const { customer, items, total, paymentMethod } = req.body;

  if (!customer || !items || !Array.isArray(items) || items.length === 0 || !paymentMethod) {
    return res.status(400).json({ error: 'Invalid order payload' });
  }

  const selectedMethod = paymentMethods.find((method) => method.id === paymentMethod);
  if (!selectedMethod) {
    return res.status(400).json({ error: 'Invalid payment method' });
  }

  const validItems = items.map((item) => {
    const product = products.find((product) => product.id === Number(item.id));
    if (!product) {
      return null;
    }
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: Number(item.quantity) || 1
    };
  });

  if (validItems.includes(null)) {
    return res.status(400).json({ error: 'One or more order items are invalid' });
  }

  const calculatedTotal = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = {
    id: orders.length + 1,
    customer,
    items: validItems,
    paymentMethod: selectedMethod,
    total: Number(calculatedTotal.toFixed(2)),
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  res.status(201).json({ message: 'Order received', order });
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
