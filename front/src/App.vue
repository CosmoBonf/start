<template>
  <div class="app-shell">
    <header class="topbar">
      <h1>My PWA App</h1>
      <nav>
        <RouterLink to="/">Início</RouterLink>
      </nav>
    </header>
    <main>
      <RouterView />
    </main>
    <footer class="footer">Feito com Vue 3 + PWA</footer>
  </div>
</template>

<script setup>
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a, #111827);
  color: #e5e7eb;
  display: flex;
  flex-direction: column;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.topbar h1 {
  font-size: 1.25rem;
  margin: 0;
}
nav a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 600;
}
nav a:hover {
  color: #7dd3fc;
}
main {
  flex: 1;
  padding: 24px;
}
.footer {
  padding: 12px 24px;
  text-align: center;
  font-size: 0.9rem;
  color: #94a3b8;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
</style>
