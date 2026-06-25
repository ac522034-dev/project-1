window.addEventListener('DOMContentLoaded', async () => {
  const grid = document.querySelector('#product-grid');
  if (!grid) return;

  try {
    const response = await fetch('/api/products');
    const products = await response.json();

    grid.innerHTML = products
      .map(
        (product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" />
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-meta">
          <span><strong>${formatCurrency(product.price)}</strong></span>
          <a href="product.html?id=${product.id}" class="button button-secondary">View</a>
        </div>
      </article>`
      )
      .join('');
  } catch (error) {
    grid.textContent = 'Unable to load products. Please try again later.';
  }
});
