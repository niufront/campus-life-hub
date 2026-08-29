<template>
  <div class="dashboard">
    <!-- 顶部欢迎 -->
    <div class="welcome-card card">
      <h2>📅 {{ todayText }}　第{{ currentWeek }}周</h2>
      <p>欢迎回来，{{ userStore.userInfo?.nickname || '同学' }}</p>
    </div>

    <!-- 四宫格 -->
    <div class="grid-2" style="margin-top:16px">
      <!-- 今日待办 -->
      <div class="card">
        <h3>📋 今日待办</h3>
        <div v-if="todayTodos.length === 0" class="empty">暂无待办</div>
        <div v-for="t in todayTodos" :key="t.id" class="todo-item">
          <span :class="['dot', t.priority]"></span>
          <span :class="{ done: t.status === 'done' }">{{ t.title }}</span>
        </div>
      </div>

      <!-- 最近 DDL -->
      <div class="card">
        <h3>⏰ 最近 DDL</h3>
        <div v-if="upcomingDdls.length === 0" class="empty">暂无截止任务</div>
        <div v-for="t in upcomingDdls" :key="t.id" class="ddl-item">
          <span>{{ t.title }}</span>
          <el-tag :type="isUrgent(t.deadline) ? 'danger' : 'info'" size="small">{{ deadlineText(t.deadline) }}</el-tag>
        </div>
      </div>

      <!-- 本月支出 -->
      <div class="card">
        <h3>💰 本月支出</h3>
        <div class="stat-big">¥{{ monthExpense.toFixed(0) }}</div>
        <el-progress v-if="monthBudget > 0" :percentage="Math.min(100, (monthExpense / monthBudget * 100))" :color="monthExpense > monthBudget ? '#F56C6C' : '#409EFF'" />
        <p v-if="monthBudget > 0" class="sub-text">预算 ¥{{ monthBudget }}，剩余 ¥{{ (monthBudget - monthExpense).toFixed(0) }}</p>
      </div>

      <!-- GPA 摘要 -->
      <div class="card">
        <h3>📊 GPA 摘要</h3>
        <div class="gpa-row">
          <div><div class="stat-big">{{ currentGpa }}</div><div class="sub-text">本学期 GPA</div></div>
          <div><div class="stat-big">{{ cumulativeGpa }}</div><div class="sub-text">累计 GPA</div></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
dayjs.locale('zh-cn');
import { useUserStore } from '@/stores/user';
import { getTodos } from '@/api/modules/todo';
import { getGpaSummary } from '@/api/modules/grade';
import { getExpenseStats } from '@/api/modules/expense';
import { deadlineText, isUrgent } from '@/utils/date';

const userStore = useUserStore();
const todayText = dayjs().format('YYYY年M月D日 dddd');
const currentWeek = ref(1);

const todayTodos = ref([]);
const upcomingDdls = ref([]);
const monthExpense = ref(0);
const monthBudget = ref(0);
const currentGpa = ref('0.00');
const cumulativeGpa = ref('0.00');

onMounted(async () => {
  try {
    const [todoRes, gpaRes, expRes] = await Promise.allSettled([
      getTodos({ status: 'todo' }),
      getGpaSummary(),
      getExpenseStats({ year_month: dayjs().format('YYYY-MM') }),
    ]);

    if (todoRes.status === 'fulfilled') {
      const todos = todoRes.value.data || [];
      todayTodos.value = todos.slice(0, 5);
      upcomingDdls.value = todos.filter(t => t.deadline).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 3);
    }
    if (gpaRes.status === 'fulfilled') {
      cumulativeGpa.value = gpaRes.value.data?.cumulative || '0.00';
    }
    if (expRes.status === 'fulfilled') {
      monthExpense.value = expRes.value.data?.expense || 0;
      monthBudget.value = expRes.value.data?.budget || 0;
    }
  } catch { /* 首次打开可能没数据 */ }
});
</script>

<style lang="scss" scoped>
.welcome-card {
  background: linear-gradient(135deg, #409EFF, #764ba2);
  color: #fff;
  h2 { font-size: 20px; }
  p { opacity: 0.85; margin-top: 4px; }
}
.card h3 { font-size: 15px; margin-bottom: 12px; color: #303133; }
.todo-item { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: 14px; }
.done { text-decoration: line-through; color: #909399; }
.dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.dot.high { background: #F56C6C; }
.dot.medium { background: #E6A23C; }
.dot.low { background: #67C23A; }
.ddl-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; font-size: 14px; }
.stat-big { font-size: 28px; font-weight: 700; color: #303133; }
.sub-text { font-size: 12px; color: #909399; margin-top: 4px; }
.gpa-row { display: flex; gap: 32px; text-align: center; margin-top: 8px; }
.empty { color: #C0C4CC; font-size: 14px; padding: 20px 0; text-align: center; }
</style>

<!-- 暗色模式覆盖（不 scoped，确保优先级） -->
<style>
html.dark .dashboard .stat-big { color: #e0e0e0 !important; }
html.dark .dashboard .card h3 { color: #e0e0e0 !important; }
html.dark .dashboard .sub-text { color: #a0a0a0 !important; }
html.dark .dashboard .todo-item { color: #d0d0d0; }
html.dark .dashboard .ddl-item { color: #d0d0d0; }
html.dark .dashboard .empty { color: #777 !important; }
</style>
