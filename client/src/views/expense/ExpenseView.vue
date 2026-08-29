<template>
  <div class="expense-page">
    <div class="page-header">
      <h2>💰 个人记账</h2>
      <div>
        <el-date-picker v-model="currentMonth" type="month" format="YYYY年M月" style="width:160px" @change="loadData" />
        <el-button type="primary" style="margin-left:8px" @click="openCreate">+ 记一笔</el-button>
        <el-button type="danger" style="margin-left:8px" @click="handleDeleteAll">全部删除</el-button>
        <el-select v-model="expenseSortBy" placeholder="排序" style="width:130px;margin-left:8px" @change="sortExpenses">
          <el-option label="按日期" value="date" />
          <el-option label="按金额降序" value="amountDesc" />
          <el-option label="按金额升序" value="amountAsc" />
        </el-select>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="grid-3" style="margin-bottom:16px">
      <div class="stat-card"><div class="stat-value" style="color:#F56C6C">¥{{ stats.expense?.toFixed(2) || '0.00' }}</div><div class="stat-label">本月支出</div></div>
      <div class="stat-card"><div class="stat-value" style="color:#67C23A">¥{{ stats.income?.toFixed(2) || '0.00' }}</div><div class="stat-label">本月收入</div></div>
      <div class="stat-card">
        <div class="stat-value">¥{{ stats.budgetRemaining?.toFixed(2) || '---' }}</div>
        <div class="stat-label">预算剩余</div>
        <el-progress v-if="stats.budget > 0" :percentage="Math.min(100, stats.expense / stats.budget * 100)" :color="stats.expense > stats.budget ? '#F56C6C' : '#409EFF'" style="margin-top:8px" />
      </div>
    </div>

    <!-- 图表 -->
    <div class="grid-2" style="margin-bottom:16px">
      <div class="card"><div ref="pieRef" style="height:260px"></div></div>
      <div class="card"><div ref="lineRef" style="height:260px"></div></div>
    </div>

    <!-- 流水表格 -->
    <div class="card">
      <el-table :data="expenses" stripe>
        <el-table-column prop="date" label="日期" width="110" />
        <el-table-column label="类型" width="70">
          <template #default="{ row }">
            <el-tag :type="row.type === 'income' ? 'success' : 'danger'" size="small">{{ row.type === 'income' ? '收入' : '支出' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="100">
          <template #default="{ row }">{{ categoryMap[row.category] || row.category }}</template>
        </el-table-column>
        <el-table-column label="金额" width="120">
          <template #default="{ row }">
            <span :style="{ color: row.type === 'income' ? '#67C23A' : '#F56C6C' }">
              {{ row.type === 'income' ? '+' : '-' }}¥{{ parseFloat(row.amount).toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="备注" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 记账弹窗 -->
    <el-dialog v-model="showDialog" title="记一笔" width="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="类型">
          <el-radio-group v-model="form.type">
            <el-radio value="expense">支出</el-radio>
            <el-radio value="income">收入</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="金额"><el-input-number v-model="form.amount" :min="0.01" :precision="2" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width:100%">
            <el-option v-for="(v,k) in categoryMap" :key="k" :label="v" :value="k" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期"><el-date-picker v-model="form.date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.note" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';
import * as echarts from 'echarts';
import { getExpenses, createExpense, deleteExpense, deleteAllExpenses, getExpenseStats } from '@/api/modules/expense';

const categoryMap = { food:'🍜 餐饮', transport:'🚌 交通', shopping:'🛒 购物', entertainment:'🎮 娱乐', study:'📚 学习', other:'📦 其他' };
const currentMonth = ref(new Date());
const expenses = ref([]);
const stats = ref({});
const showDialog = ref(false);
const expenseSortBy = ref('date');
const pieRef = ref(null);
const lineRef = ref(null);
const form = ref({ type:'expense', amount:25, category:'food', date: dayjs().format('YYYY-MM-DD'), note:'' });

// 保存图表实例，防止重复 init
let pieChart = null;
let lineChart = null;

function getYM() { return dayjs(currentMonth.value).format('YYYY-MM'); }

function sortExpenses() {
  if (expenseSortBy.value === 'amountDesc') {
    expenses.value.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
  } else if (expenseSortBy.value === 'amountAsc') {
    expenses.value.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount));
  } else {
    expenses.value.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
}

async function loadData() {
  const ym = getYM();
  const [listRes, statsRes] = await Promise.all([
    getExpenses({ year_month: ym }),
    getExpenseStats({ year_month: ym })
  ]);
  expenses.value = listRes.data || [];
  stats.value = statsRes.data || {};
  sortExpenses();
  await nextTick();
  renderCharts();
}

function renderCharts() {
  // 饼图
  if (pieRef.value) {
    if (!pieChart) pieChart = echarts.init(pieRef.value);
    if (stats.value.byCategory?.length) {
      pieChart.setOption({
        title:{ text:'支出分类', left:'center', textStyle:{ fontSize:14 }},
        tooltip:{ trigger:'item' },
        series:[{ type:'pie', radius:'60%', data: stats.value.byCategory.map(c => ({ name: categoryMap[c.category] || c.category, value: parseFloat(c.total) })) }]
      }, true);
    } else {
      pieChart.clear();
    }
  }
  // 折线图
  if (lineRef.value) {
    if (!lineChart) lineChart = echarts.init(lineRef.value);
    if (stats.value.daily?.length) {
      lineChart.setOption({
        title:{ text:'每日支出', left:'center', textStyle:{ fontSize:14 }},
        xAxis:{ type:'category', data: stats.value.daily.map(d => dayjs(d.date).format('MM/DD')) },
        yAxis:{ type:'value' },
        series:[{ data: stats.value.daily.map(d => parseFloat(d.total)), type:'line', smooth:true, areaStyle:{}, itemStyle:{ color:'#E6A23C' } }]
      }, true);
    } else {
      lineChart.clear();
    }
  }
}

function openCreate() {
  form.value = { type:'expense', amount:25, category:'food', date: dayjs().format('YYYY-MM-DD'), note:'' };
  showDialog.value = true;
}

async function handleSave() {
  await createExpense(form.value);
  ElMessage.success('记录成功');
  showDialog.value = false;
  await loadData();
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除？', '提示');
  await deleteExpense(row.id);
  ElMessage.success('已删除');
  await loadData();
}

onMounted(loadData);

async function handleDeleteAll() {
  await ElMessageBox.confirm('确定删除全部记账记录？此操作不可撤销！', '警告', { type: 'warning' });
  await deleteAllExpenses();
  ElMessage.success('全部删除成功');
  await loadData();
}
</script>

<style lang="scss" scoped>
.stat-card { background:#fff; border-radius:8px; padding:20px; text-align:center; box-shadow:0 2px 12px rgba(0,0,0,0.08); }
.stat-value { font-size:24px; font-weight:700; color:#303133; }
.stat-label { font-size:14px; color:#909399; margin-top:4px; }
</style>

<style>
html.dark .expense-page .stat-value { color: #e0e0e0 !important; }
html.dark .expense-page .stat-label { color: #a0a0a0 !important; }
</style>
