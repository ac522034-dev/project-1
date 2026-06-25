window.addEventListener('DOMContentLoaded', () => {
  const cartList = document.querySelector('#cart-list');
  const cartSummary = document.querySelector('#cart-summary');
  const result = document.querySelector('#order-result');
  const form = document.querySelector('#checkout-form');
  const paymentSelect = document.querySelector('#payment-method');

  async function loadPaymentMethods() {
    try {
      const response = await fetch('/api/payment-methods');
      const methods = await response.json();
      paymentSelect.innerHTML = `
        <option value="">Choose a payment method</option>
        ${methods
          .map((method) => `<option value="${method.id}">${method.label}</option>`)
          .join('')}
      `;
    } catch (error) {
      paymentSelect.innerHTML = '<option value="">Unable to load payment methods</option>';
    }
  }

  function renderCart() {
    const cart = getCart();
    if (!cart.length) {
      cartList.innerHTML = '<p>Your cart is empty.</p>';
      cartSummary.innerHTML = '';
      return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cartList.innerHTML = cart
      .map(
        (item) => `
      <div class="cart-item">
        <div>
          <h4>${item.name}</h4>
          <p>${formatCurrency(item.price)} each</p>
        </div>
        <div class="item-controls">
          <label>
            Qty
            <input type="number" min="1" value="${item.quantity}" data-id="${item.id}" class="qty-input" />
          </label>
          <button class="button button-secondary remove-button" data-id="${item.id}">Remove</button>
        </div>
        <p><strong>Subtotal:</strong> ${formatCurrency(item.price * item.quantity)}</p>
      </div>`
      )
      .join('');

    cartSummary.innerHTML = `
      <div class="cart-summary">
        <p><strong>Items:</strong> ${cart.length}</p>
        <p><strong>Total:</strong> ${formatCurrency(total)}</p>
      </div>`;

    document.querySelectorAll('.remove-button').forEach((button) => {
      button.addEventListener('click', () => {
        removeFromCart(button.dataset.id);
        renderCart();
      });
    });

    document.querySelectorAll('.qty-input').forEach((input) => {
      input.addEventListener('change', () => {
        const cart = getCart();
        const item = cart.find((entry) => entry.id === Number(input.dataset.id));
        if (!item) return;
        item.quantity = Math.max(1, Number(input.value));
        saveCart(cart);
        renderCart();
      });
    });
  }

  loadPaymentMethods();
  renderCart();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const cart = getCart();
    if (!cart.length) {
      result.textContent = 'Add items to your cart before checking out.';
      return;
    }

    const customer = {
      name: document.querySelector('#customer-name').value.trim(),
      email: document.querySelector('#customer-email').value.trim(),
      address: document.querySelector('#customer-address').value.trim()
    };

    if (!customer.name || !customer.email || !customer.address) {
      result.textContent = 'Please complete all checkout fields.';
      return;
    }

    const payload = {
      customer,
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      paymentMethod: paymentSelect.value
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const body = await response.json();
      if (!response.ok) {
        result.textContent = body.error || 'Order could not be processed.';
        return;
      }

      localStorage.removeItem(cartKey);
      updateCartCount();
      renderCart();
      result.textContent = `Order #${body.order.id} confirmed! Total: ${formatCurrency(body.order.total)} (Paid via ${body.order.paymentMethod.label})`;
      form.reset();
    } catch (error) {
      result.textContent = 'Unable to submit order. Please try again later.';
    }
  });
});
