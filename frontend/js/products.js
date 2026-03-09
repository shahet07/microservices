async function loadProducts() {
  const products = await request("/api/products");
  const list = document.getElementById("productsList");
  list.innerHTML = "";
  products.forEach((p) => list.appendChild(listItem(`${p._id} | ${p.name} | $${Number(p.price).toFixed(2)} | stock ${p.stock}`)));
  document.getElementById("productsCount").textContent = String(products.length);
}

window.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("productForm");
  const refresh = document.getElementById("loadProducts");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    payload.price = Number(payload.price);
    payload.stock = Number(payload.stock || 0);

    try {
      await request("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      form.reset();
      showToast("Product created");
      await loadProducts();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  refresh.addEventListener("click", () => loadProducts().catch((err) => showToast(err.message, true)));
  loadProducts().catch((err) => showToast(err.message, true));
});
