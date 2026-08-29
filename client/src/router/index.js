import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/stores/user';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/dashboard/DashboardView.vue'), meta: { title: '首页' } },
      { path: 'course', name: 'Course', component: () => import('@/views/course/CourseView.vue'), meta: { title: '课程表' } },
      { path: 'todo', name: 'Todo', component: () => import('@/views/todo/TodoView.vue'), meta: { title: '待办' } },
      { path: 'grade', name: 'Grade', component: () => import('@/views/grade/GradeView.vue'), meta: { title: '成绩' } },
      { path: 'expense', name: 'Expense', component: () => import('@/views/expense/ExpenseView.vue'), meta: { title: '记账' } },
      { path: 'note', name: 'Note', component: () => import('@/views/note/NoteView.vue'), meta: { title: '笔记' } },
      { path: 'pomodoro', name: 'Pomodoro', component: () => import('@/views/pomodoro/PomodoroView.vue'), meta: { title: '番茄钟' } },
      { path: 'settings', name: 'Settings', component: () => import('@/views/settings/SettingsView.vue'), meta: { title: '设置' } },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  if (to.meta.requiresAuth !== false && !userStore.token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
