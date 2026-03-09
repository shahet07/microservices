async function loadOrders() {
  const orders = await request("/api/orders");
  const list = document.getElementById("ordersList");
  list.innerHTML = "";
  const revenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  orders.forEach((o) => list.appendChild(listItem(`#${o.id} U${o.user_id} ${o.product_name} x${o.quantity} = $${Number(o.total).toFixed(2)}`)));
  document.getElementById("ordersCount").textContent = String(orders.length);
  document.getElementById("ordersRevenue").textContent = `$${revenue.toFixed(2)}`;
}

window.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("orderForm");
  const refresh = document.getElementById("loadOrders");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    payload.user_id = Number(payload.user_id);
    payload.quantity = Number(payload.quantity);

    try {
      await request("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      form.reset();
      showToast("Order placed");
      await loadOrders();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  refresh.addEventListener("click", () => loadOrders().catch((err) => showToast(err.message, true)));
  loadOrders().catch((err) => showToast(err.message, true));
});
