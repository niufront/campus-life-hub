<template>
  <div class="grade-page">
    <div class="page-header">
      <h2>📊 成绩管理</h2>
      <div>
        <el-button @click="showSemesterDialog = true" style="margin-right:8px">+ 新建学期</el-button>
        <el-button type="primary" @click="openCreate">+ 录入成绩</el-button>
        <el-button type="danger" @click="handleDeleteAll">全部删除</el-button>
      </div>
    </div>

    <!-- GPA 卡片 -->
    <div class="grid-3" style="margin-bottom:16px">
      <div class="stat-card"><div class="stat-value">{{ cumulativeGpa }}</div><div class="stat-label">累计绩点</div></div>
      <div class="stat-card"><div class="stat-value">{{ totalCredits }}</div><div class="stat-label">总学分</div></div>
      <div class="stat-card"><div class="stat-value">{{ gradeList.length }}</div><div class="stat-label">课程数</div></div>
    </div>

    <!-- 图表区 -->
    <div class="grid-2" style="margin-bottom:16px">
      <div class="card"><div ref="lineChartRef" style="height:260px"></div></div>
      <div class="card"><div ref="barChartRef" style="height:260px"></div></div>
    </div>

    <!-- 排序 -->
    <div style="margin-bottom:12px">
      <el-select v-model="gradeSortBy" placeholder="排序方式" style="width:140px" @change="sortGrades">
        <el-option label="默认排序" value="default" />
        <el-option label="按成绩降序" value="scoreDesc" />
        <el-option label="按成绩升序" value="scoreAsc" />
        <el-option label="按学分降序" value="creditDesc" />
        <el-option label="按绩点降序" value="gpaDesc" />
      </el-select>
    </div>

    <!-- 成绩表格 -->
    <div class="card">
      <el-table :data="gradeList" stripe>
        <el-table-column label="学期" width="140">
          <template #default="{ row }">{{ getSemesterName(row.semester_id) }}</template>
        </el-table-column>
        <el-table-column prop="course_name" label="课程" />
        <el-table-column prop="credit" label="学分" width="80" />
        <el-table-column prop="score" label="成绩" width="80" />
        <el-table-column prop="gpa_points" label="绩点" width="80" />
        <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 录入成绩弹窗 -->
    <el-dialog v-model="showDialog" :title="editId ? '编辑成绩' : '录入成绩'" width="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="学期">
          <el-select v-model="form.semester_id" style="width:100%" placeholder="请选择学期">
            <el-option v-for="s in semesters" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="课程名"><el-input v-model="form.course_name" /></el-form-item>
        <el-form-item label="学分"><el-input-number v-model="form.credit" :min="0.5" :max="10" :step="0.5" /></el-form-item>
        <el-form-item label="成绩"><el-input-number v-model="form.score" :min="0" :max="100" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" placeholder="可选，如：任课老师、考试类型等" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 新建学期弹窗 -->
    <el-dialog v-model="showSemesterDialog" title="新建学期" width="420px">
      <el-form :model="semesterForm" label-width="80px">
        <el-form-item label="学期名称"><el-input v-model="semesterForm.name" placeholder="如：2026年春季学期" /></el-form-item>
        <el-form-item label="开始日期"><el-date-picker v-model="semesterForm.start_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="结束日期"><el-date-picker v-model="semesterForm.end_date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showSemesterDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreateSemester">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import { getGrades, createGrade, updateGrade, deleteGrade, deleteAllGrades, getGpaSummary } from '@/api/modules/grade';
import { getSemesters, createSemester } from '@/api/modules/course';

const gradeList = ref([]);
const semesters = ref([]);
const showDialog = ref(false);
const showSemesterDialog = ref(false);
const editId = ref(null);
const form = ref({ semester_id: null, course_name: '', credit: 3, score: 80, remark: '' });
const semesterForm = ref({ name:'', start_date: dayjs().format('YYYY-MM-DD'), end_date: dayjs().add(4, 'month').format('YYYY-MM-DD') });
const cumulativeGpa = ref('0.00');
const gradeSortBy = ref('default');
const lineChartRef = ref(null);
const barChartRef = ref(null);

const totalCredits = computed(() => gradeList.value.reduce((s, g) => s + parseFloat(g.credit || 0), 0).toFixed(1));

function getSemesterName(id) {
  const s = semesters.value.find(s => s.id === id);
  return s ? s.name : '';
}

function sortGrades() {
  if (gradeSortBy.value === 'scoreDesc') {
    gradeList.value.sort((a, b) => (parseFloat(b.score) || 0) - (parseFloat(a.score) || 0));
  } else if (gradeSortBy.value === 'scoreAsc') {
    gradeList.value.sort((a, b) => (parseFloat(a.score) || 0) - (parseFloat(b.score) || 0));
  } else if (gradeSortBy.value === 'creditDesc') {
    gradeList.value.sort((a, b) => (parseFloat(b.credit) || 0) - (parseFloat(a.credit) || 0));
  } else if (gradeSortBy.value === 'gpaDesc') {
    gradeList.value.sort((a, b) => (parseFloat(b.gpa_points) || 0) - (parseFloat(a.gpa_points) || 0));
  }
}

async function loadData() {
  const [gradeRes, semesterRes, gpaRes] = await Promise.all([
    getGrades(), getSemesters(), getGpaSummary()
  ]);
  gradeList.value = gradeRes.data || [];
  semesters.value = semesterRes.data || [];
  cumulativeGpa.value = gpaRes.data?.cumulative || '0.00';
  sortGrades();
  await nextTick();
  renderCharts(gpaRes.data);
}

function renderCharts(gpaData) {
  if (lineChartRef.value && gpaData?.bySemester && Object.keys(gpaData.bySemester).length > 0) {
    const chart = echarts.init(lineChartRef.value);
    const names = [], values = [];
    for (const [sid, gpa] of Object.entries(gpaData.bySemester)) {
      const s = semesters.value.find(s => s.id == sid);
      names.push(s?.name || `学期${sid}`);
      values.push(parseFloat(gpa));
    }
    chart.setOption({ title:{ text:'绩点趋势', left:'center', textStyle:{ fontSize:14 }}, xAxis:{ type:'category', data:names }, yAxis:{ type:'value', min:0, max:4 }, series:[{ data:values, type:'line', smooth:true, areaStyle:{}, itemStyle:{ color:'#409EFF' } }] });
  }
  if (barChartRef.value && gradeList.value.length > 0) {
    const chart = echarts.init(barChartRef.value);
    chart.setOption({
      title:{ text:'各科成绩', left:'center', textStyle:{ fontSize:14 }},
      xAxis:{ type:'category', data:gradeList.value.map(g=>g.course_name), axisLabel:{ rotate:30, fontSize:11 }},
      yAxis:{ type:'value', min:0, max:100 },
      series:[{ data:gradeList.value.map(g=>g.score), type:'bar', itemStyle:{ color:'#67C23A' } }]
    });
  }
}

function openCreate() {
  editId.value = null;
  form.value = { semester_id: semesters.value[0]?.id || null, course_name:'', credit:3, score:80, remark:'' };
  showDialog.value = true;
}

function openEdit(row) {
  editId.value = row.id;
  form.value = { ...row };
  showDialog.value = true;
}

async function handleSave() {
  if (!form.value.course_name) return ElMessage.warning('请输入课程名');
  if (!form.value.semester_id) return ElMessage.warning('请选择学期');
  if (editId.value) { await updateGrade(editId.value, form.value); }
  else { await createGrade(form.value); }
  ElMessage.success('保存成功');
  showDialog.value = false;
  await loadData();
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除？', '提示');
  await deleteGrade(row.id);
  ElMessage.success('已删除');
  await loadData();
}

async function handleCreateSemester() {
  if (!semesterForm.value.name) return ElMessage.warning('请输入学期名称');
  await createSemester(semesterForm.value);
  ElMessage.success('创建成功');
  showSemesterDialog.value = false;
  semesterForm.value = { name:'', start_date: dayjs().format('YYYY-MM-DD'), end_date: dayjs().add(4, 'month').format('YYYY-MM-DD') };
  await loadData();
}

onMounted(loadData);

async function handleDeleteAll() {
  await ElMessageBox.confirm('确定删除全部成绩记录？此操作不可撤销！', '警告', { type: 'warning' });
  await deleteAllGrades();
  ElMessage.success('全部删除成功');
  await loadData();
}
</script>

<style lang="scss" scoped>
.stat-card { background: #fff; border-radius: 8px; padding: 20px; text-align: center; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
.stat-value { font-size: 28px; font-weight: 700; color: #303133; }
.stat-label { font-size: 14px; color: #909399; margin-top: 4px; }
</style>

<style>
html.dark .grade-page .stat-value { color: #e0e0e0 !important; }
html.dark .grade-page .stat-label { color: #a0a0a0 !important; }
</style>
