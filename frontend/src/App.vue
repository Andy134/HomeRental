<template>
  <div>
    <NavBar />
    <div class="container-fluid">
      <div class="row">
        <div class="col-2 p-0">
          <Sidebar />
        </div>
        <main class="col-10">
          <div class="container mt-4">
            <router-view />
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script>
import NavBar from './components/NavBar.vue'
import Sidebar from './components/Sidebar.vue'
export default { components: { NavBar, Sidebar } }
</script>
