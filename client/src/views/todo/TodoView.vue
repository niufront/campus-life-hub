<template>
  <div class="todo-page">
    <div class="page-header">
      <h2>✅ 待办管理</h2>
      <div>
        <el-radio-group v-model="viewMode" size="small">
          <el-radio-button value="list">列表</el-radio-button>
          <el-radio-button value="board">看板</el-radio-button>
        </el-radio-group>
        <el-button type="primary" style="margin-left:8px" @click="openCreate">+ 新建任务</el-button>
        <el-button type="danger" style="margin-left:8px" @click="handleDeleteAll">全部删除</el-button>
      </div>
    </div>

    <!-- 筛选 + 排序 -->
    <div class="filter-bar">
      <el-select v-model="filterCategory" placeholder="分类筛选" clearable style="width:120px" @change="loadTodos">
        <el-option label="全部" value="" />
        <el-option label="作业" value="homework" />
        <el-option label="考试" value="exam" />
        <el-option label="社团" value="club" />
        <el-option label="个人" value="personal" />
      </el-select>
      <el-select v-model="filterStatus" placeholder="状态筛选" clearable style="width:120px;margin-left:8px" @change="loadTodos">
        <el-option label="全部" value="" />
        <el-option label="未完成" value="todo" />
        <el-option label="进行中" value="doing" />
        <el-option label="已完成" value="done" />
      </el-select>
      <el-select v-model="sortBy" placeholder="排序方式" style="width:140px;margin-left:8px" @change="sortTodos">
        <el-option label="默认排序" value="default" />
        <el-option label="按优先级" value="priority" />
        <el-option label="按截止日期" value="deadline" />
        <el-option label="按创建时间" value="created" />
      </el-select>
    </div>

    <!-- 列表视图 -->
    <div v-if="viewMode === 'list'">
      <el-table :data="todos" stripe style="width:100%">
        <el-table-column width="50">
          <template #default="{ row }">
            <el-checkbox :model-value="row.status === 'done'" @change="toggleDone(row)" />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="任务">
          <template #default="{ row }">
            <span :class="{ done: row.status === 'done' }">{{ row.title }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'done' ? 'success' : row.status === 'doing' ? 'warning' : 'info'" size="small">
              {{ { todo:'待办', doing:'进行中', done:'已完成' }[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="row.priority === 'high' ? 'danger' : row.priority === 'medium' ? 'warning' : 'success'" size="small">
              {{ { high:'高', medium:'中', low:'低' }[row.priority] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="80">
          <template #default="{ row }">{{ categoryMap[row.category] || row.category }}</template>
        </el-table-column>
        <el-table-column label="截止日期" width="160">
          <template #default="{ row }">
            <span v-if="row.deadline" :class="{ urgent: isUrgent(row.deadline) }">{{ deadlineText(row.deadline) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 看板视图 -->
    <div v-else class="board">
      <div v-for="col in columns" :key="col.status" class="board-col">
        <h3>{{ col.label }} ({{ getColTodos(col.status).length }})</h3>
        <div class="board-items">
          <div v-for="t in getColTodos(col.status)" :key="t.id" class="board-card" :class="{ urgent: isUrgent(t.deadline) }">
            <div class="board-card-title">{{ t.title }}</div>
            <div class="board-card-meta">
              <el-tag :type="t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'success'" size="small">
                {{ { high:'高', medium:'中', low:'低' }[t.priority] }}
              </el-tag>
              <span v-if="t.deadline" class="deadline">{{ deadlineText(t.deadline) }}</span>
            </div>
            <div class="board-card-actions">
              <el-button v-if="t.status === 'todo'" link size="small" @click="moveStatus(t, 'doing')">开始处理</el-button>
              <el-button v-if="t.status === 'todo'" link size="small" @click="moveStatus(t, 'done')">直接完成</el-button>
              <el-button v-if="t.status === 'doing'" link size="small" @click="moveStatus(t, 'todo')">退回待办</el-button>
              <el-button v-if="t.status === 'doing'" link size="small" @click="moveStatus(t, 'done')">标记完成</el-button>
              <el-button v-if="t.status === 'done'" link size="small" @click="moveStatus(t, 'todo')">重新开始</el-button>
              <el-button v-if="t.status === 'done'" link size="small" @click="moveStatus(t, 'doing')">继续处理</el-button>
              <el-button link size="small" type="primary" @click="openEdit(t)">编辑</el-button>
              <el-button link size="small" type="danger" @click="handleDelete(t)">删除</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 弹窗 -->
    <el-dialog v-model="showDialog" :title="editId ? '编辑任务' : '新建任务'" width="480px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="优先级">
          <el-radio-group v-model="form.priority">
            <el-radio value="high">高</el-radio>
            <el-radio value="medium">中</el-radio>
            <el-radio value="low">低</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category">
            <el-option label="作业" value="homework" />
            <el-option label="考试" value="exam" />
            <el-option label="社团" value="club" />
            <el-option label="个人" value="personal" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期"><el-date-picker v-model="form.deadline" type="datetime" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getTodos, createTodo, updateTodo, deleteTodo, deleteAllTodos } from '@/api/modules/todo';
import { deadlineText, isUrgent } from '@/utils/date';

const categoryMap = { homework:'作业', exam:'考试', club:'社团', personal:'个人' };
const columns = [
  { status: 'todo', label: '📋 待办' },
  { status: 'doing', label: '🔄 进行中' },
  { status: 'done', label: '✅ 已完成' },
];

const todos = ref([]);
const viewMode = ref('list');
const filterCategory = ref('');
const filterStatus = ref('');
const sortBy = ref('default');
const showDialog = ref(false);
const editId = ref(null);
const form = ref({ title:'', description:'', priority:'medium', category:'personal', deadline: null });

function getColTodos(status) { return todos.value.filter(t => t.status === status); }

const priorityOrder = { high: 0, medium: 1, low: 2 };

function sortTodos() {
  if (sortBy.value === 'priority') {
    todos.value.sort((a, b) => (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1));
  } else if (sortBy.value === 'deadline') {
    todos.value.sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  } else if (sortBy.value === 'created') {
    todos.value.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
}

async function loadTodos() {
  const params = {};
  if (filterCategory.value) params.category = filterCategory.value;
  if (filterStatus.value) params.status = filterStatus.value;
  const res = await getTodos(params);
  todos.value = res.data || [];
  sortTodos();
}

function openCreate() {
  editId.value = null;
  form.value = { title:'', description:'', priority:'medium', category:'personal', deadline: null };
  showDialog.value = true;
}

function openEdit(row) {
  editId.value = row.id;
  form.value = { ...row };
  showDialog.value = true;
}

async function handleSave() {
  if (!form.value.title) return ElMessage.warning('请输入标题');
  if (editId.value) {
    await updateTodo(editId.value, form.value);
    ElMessage.success('更新成功');
  } else {
    await createTodo(form.value);
    ElMessage.success('创建成功');
  }
  showDialog.value = false;
  await loadTodos();
}

async function toggleDone(row) {
  const status = row.status === 'done' ? 'todo' : 'done';
  await updateTodo(row.id, { status });
  await loadTodos();
}

async function moveStatus(row, status) {
  await updateTodo(row.id, { status });
  await loadTodos();
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除？', '提示');
  await deleteTodo(row.id);
  ElMessage.success('已删除');
  await loadTodos();
}

onMounted(loadTodos);

async function handleDeleteAll() {
  await ElMessageBox.confirm('确定删除全部待办任务？此操作不可撤销！', '警告', { type: 'warning' });
  await deleteAllTodos();
  ElMessage.success('全部删除成功');
  await loadTodos();
}
</script>

<style lang="scss" scoped>
.done { text-decoration: line-through; color: #909399; }
.urgent { color: #F56C6C; font-weight: 600; }
.filter-bar { margin-bottom: 16px; display: flex; }
.board { display: flex; gap: 16px; }
.board-col { flex: 1; background: #f5f7fa; border-radius: 8px; padding: 12px; min-height: 400px; h3 { font-size: 14px; margin-bottom: 12px; } }
.board-items { display: flex; flex-direction: column; gap: 10px; }
.board-card { background: #fff; border-radius: 8px; padding: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); border-left: 3px solid #409EFF; &.urgent { border-left-color: #F56C6C; } }
.board-card-title { font-size: 14px; font-weight: 500; margin-bottom: 8px; }
.board-card-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 12px; color: #909399; }
.board-card-actions { display: flex; gap: 4px; flex-wrap: wrap; }
</style>
