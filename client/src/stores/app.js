import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false);
  const darkMode = ref(localStorage.getItem('darkMode') === 'true');

  // 初始化时应用暗色模式
  if (darkMode.value) {
    document.documentElement.classList.add('dark');
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  }

  function setDarkMode(val) {
    darkMode.value = val;
    localStorage.setItem('darkMode', val);
    document.documentElement.classList.toggle('dark', val);
  }

  return { sidebarCollapsed, darkMode, toggleSidebar, setDarkMode };
});
