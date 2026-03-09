async function loadHomeKpis() {
  try {
    const [users, products, orders] = await Promise.all([
      request("/api/users"),
      request("/api/products"),
      request("/api/orders"),
    ]);

    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);

    document.getElementById("kpiUsers").textContent = String(users.length);
    document.getElementById("kpiProducts").textContent = String(products.length);
    document.getElementById("kpiOrders").textContent = String(orders.length);
    document.getElementById("kpiRevenue").textContent = `$${revenue.toFixed(2)}`;
  } catch (err) {
    showToast(err.message, true);
  }
}

window.addEventListener("DOMContentLoaded", loadHomeKpis);
