window.addEventListener('DOMContentLoaded', async () => {
  const detail = document.querySelector('#product-detail');
  if (!detail) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    detail.innerHTML = '<p>Product ID is missing.</p>';
    return;
  }

  try {
    const response = await fetch(`/api/products/${id}`);
    if (!response.ok) {
      detail.innerHTML = '<p>Product not found.</p>';
      return;
    }

    const product = await response.json();

    detail.innerHTML = `
      <figure>
        <img src="${product.image}" alt="${product.name}" />
      </figure>
      <div class="product-info">
        <div>
          <h2>${product.name}</h2>
          <p>${product.description}</p>
          <div class="product-meta">
            <strong>${formatCurrency(product.price)}</strong>
            <span>${product.inventory} in stock</span>
          </div>
        </div>
        <div>
          <button id="add-cart" class="button button-primary">Add to Cart</button>
          <a href="cart.html" class="button button-secondary" style="margin-left: 0.75rem;">View Cart</a>
        </div>
      </div>
    `;

    const addCartButton = document.querySelector('#add-cart');
    addCartButton.addEventListener('click', () => {
      addToCart(product, 1);
      addCartButton.textContent = 'Added!';
      setTimeout(() => {
        addCartButton.textContent = 'Add to Cart';
      }, 1200);
    });
  } catch (error) {
    detail.innerHTML = '<p>Unable to load product details.</p>';
  }
});
