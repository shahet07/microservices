async function loadUsers() {
  const users = await request("/api/users");
  const list = document.getElementById("usersList");
  list.innerHTML = "";
  users.forEach((u) => list.appendChild(listItem(`#${u.id} ${u.name} (${u.email})`)));
  document.getElementById("usersCount").textContent = String(users.length);
}

window.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("userForm");
  const refresh = document.getElementById("loadUsers");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      await request("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      form.reset();
      showToast("User created");
      await loadUsers();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  refresh.addEventListener("click", () => loadUsers().catch((err) => showToast(err.message, true)));
  loadUsers().catch((err) => showToast(err.message, true));
});
