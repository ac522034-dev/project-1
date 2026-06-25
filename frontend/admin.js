window.addEventListener('DOMContentLoaded', () => {
  const productGrid = document.querySelector('#admin-products');
  const form = document.querySelector('#product-form');
  const result = document.querySelector('#admin-result');

  async function loadProducts() {
    try {
      const response = await fetch('/api/products');
      const products = await response.json();
      productGrid.innerHTML = products
        .map(
          (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.name}" />
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <p><strong>${formatCurrency(product.price)}</strong></p>
          <p>Stock: ${product.inventory}</p>
          <button class="button button-secondary remove-product" data-id="${product.id}">Remove</button>
        </article>`
        )
        .join('');

      document.querySelectorAll('.remove-product').forEach((button) => {
        button.addEventListener('click', async () => {
          const productId = button.dataset.id;
          try {
            const response = await fetch(`/api/products/${productId}`, {
              method: 'DELETE'
            });
            const body = await response.json();
            if (!response.ok) {
              result.textContent = body.error || 'Unable to remove product.';
              return;
            }
            result.textContent = body.message;
            loadProducts();
          } catch (error) {
            result.textContent = 'Unable to connect to the backend.';
          }
        });
      });
    } catch (error) {
      productGrid.innerHTML = '<p>Unable to load products.</p>';
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      name: document.querySelector('#product-name').value.trim(),
      price: document.querySelector('#product-price').value,
      image: document.querySelector('#product-image').value.trim(),
      description: document.querySelector('#product-description').value.trim(),
      inventory: document.querySelector('#product-inventory').value
    };

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const body = await response.json();
      if (!response.ok) {
        result.textContent = body.error || 'Unable to add product.';
        return;
      }
      result.textContent = `Product "${body.product.name}" added successfully.`;
      form.reset();
      loadProducts();
    } catch (error) {
      result.textContent = 'Unable to connect to the backend.';
    }
  });

  loadProducts();
});
