<template>
  <section class="hero">
    <div class="badge">PWA Ready</div>
    <h2>Bem-vindo ao My PWA App</h2>
    <p>
      Estrutura inicial Vue 3 + Router + Service Worker. Edite este conteúdo em
      <code>src/views/HomeView.vue</code> e comece a construir sua aplicação.
    </p>
    <button @click="showAlert">Testar ação</button>
  </section>
</template>

<script setup>
const showAlert = () => alert('PWA pronto!');
</script>

<style scoped>
.hero {
  max-width: 720px;
  margin: 0 auto;
  padding: 48px 24px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(56, 189, 248, 0.15);
  color: #7dd3fc;
  padding: 6px 12px;
  border-radius: 999px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  font-size: 0.75rem;
}
.hero h2 {
  margin: 16px 0 12px;
  font-size: 2rem;
}
.hero p {
  color: #cbd5e1;
  line-height: 1.6;
}
.hero code {
  color: #fcd34d;
}
button {
  margin-top: 20px;
  background: linear-gradient(135deg, #38bdf8, #0ea5e9);
  color: #0b1021;
  border: none;
  padding: 12px 20px;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 12px 30px rgba(14, 165, 233, 0.35);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
button:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 34px rgba(14, 165, 233, 0.45);
}
button:active {
  transform: translateY(0);
  box-shadow: 0 10px 26px rgba(14, 165, 233, 0.35);
}
</style>
