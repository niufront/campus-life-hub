<template>
  <div class="course-page">
    <div class="page-header">
      <h2>📅 课程表</h2>
      <div>
        <el-select v-model="semesterId" placeholder="选择学期" style="width:180px;margin-right:8px" @change="loadCourses">
          <el-option v-for="s in semesters" :key="s.id" :label="s.name" :value="s.id" />
        </el-select>
        <el-button @click="showSemesterDialog = true" style="margin-right:8px">+ 新建学期</el-button>
        <el-button type="primary" @click="openAddCourse">+ 添加课程</el-button>
        <el-button type="danger" @click="handleDeleteAll">全部删除</el-button>
      </div>
    </div>

    <div v-if="!semesterId" class="card" style="text-align:center;padding:60px;color:#909399">
      请先新建一个学期，然后选择学期后添加课程
    </div>

    <!-- 课程表 -->
    <div v-else class="card" style="overflow-x:auto">
      <table class="timetable">
        <thead>
          <tr>
            <th class="time-col">节次</th>
            <th v-for="d in 7" :key="d">{{ weekDays[d-1] }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in 12" :key="p">
            <td class="time-col">第{{ p }}节</td>
            <td v-for="d in 7" :key="d" :style="getCellStyle(d, p)" @click="handleCellClick(d, p)">
              <div v-if="getCourse(d, p)" class="course-block" :style="{ background: getCourse(d, p).color }">
                <div class="course-name">{{ getCourse(d, p).name }}</div>
                <div class="course-info">{{ getCourse(d, p).classroom }}</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 添加/编辑课程弹窗 -->
    <el-dialog v-model="showDialog" :title="editId ? '编辑课程' : '添加课程'" width="480px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="课程名"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="教师"><el-input v-model="form.teacher" /></el-form-item>
        <el-form-item label="教室"><el-input v-model="form.classroom" /></el-form-item>
        <el-form-item label="星期">
          <el-select v-model="form.day_of_week">
            <el-option v-for="d in 7" :key="d" :label="weekDays[d-1]" :value="d" />
          </el-select>
        </el-form-item>
        <el-form-item label="节次">
          <el-input-number v-model="form.start_period" :min="1" :max="12" />
          <span style="margin:0 8px">至</span>
          <el-input-number v-model="form.end_period" :min="1" :max="12" />
        </el-form-item>
        <el-form-item label="周次">
          <el-input-number v-model="form.week_start" :min="1" :max="30" />
          <span style="margin:0 8px">至</span>
          <el-input-number v-model="form.week_end" :min="1" :max="30" />
        </el-form-item>
        <el-form-item label="单双周">
          <el-radio-group v-model="form.week_type">
            <el-radio value="all">全部</el-radio>
            <el-radio value="odd">单周</el-radio>
            <el-radio value="even">双周</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="颜色">
          <el-color-picker v-model="form.color" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button v-if="editId" type="danger" @click="handleDelete">删除</el-button>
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
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';
import { getCourses, createCourse, updateCourse, deleteCourse, deleteAllCourses, getSemesters, createSemester } from '@/api/modules/course';

const weekDays = ['周一','周二','周三','周四','周五','周六','周日'];
const semesters = ref([]);
const semesterId = ref(null);
const courses = ref([]);
const showDialog = ref(false);
const showSemesterDialog = ref(false);
const editId = ref(null);

const defaultForm = { name:'', teacher:'', classroom:'', day_of_week:1, start_period:1, end_period:2, week_start:1, week_end:16, week_type:'all', color:'#409EFF' };
const form = ref({ ...defaultForm });
const semesterForm = ref({ name:'', start_date: dayjs().format('YYYY-MM-DD'), end_date: dayjs().add(4, 'month').format('YYYY-MM-DD') });

function getCourse(day, period) {
  return courses.value.find(c => c.day_of_week === day && c.start_period <= period && c.end_period >= period);
}

function getCellStyle(day, period) {
  const c = getCourse(day, period);
  return c ? { background: c.color + '22' } : {};
}

function handleCellClick(day, period) {
  const c = getCourse(day, period);
  if (c) {
    editId.value = c.id;
    form.value = { ...c };
    showDialog.value = true;
  }
}

function openAddCourse() {
  if (!semesterId.value) return ElMessage.warning('请先选择一个学期');
  editId.value = null;
  form.value = { ...defaultForm };
  showDialog.value = true;
}

async function loadCourses() {
  if (!semesterId.value) { courses.value = []; return; }
  const res = await getCourses({ semester_id: semesterId.value });
  courses.value = res.data || [];
}

async function loadSemesters() {
  const res = await getSemesters();
  semesters.value = res.data || [];
  if (semesters.value.length > 0) {
    semesterId.value = semesters.value[0].id;
    await loadCourses();
  }
}

async function handleSave() {
  if (!form.value.name) return ElMessage.warning('请输入课程名');
  if (editId.value) {
    await updateCourse(editId.value, form.value);
    ElMessage.success('更新成功');
  } else {
    await createCourse({ ...form.value, semester_id: semesterId.value });
    ElMessage.success('添加成功');
  }
  showDialog.value = false;
  editId.value = null;
  form.value = { ...defaultForm };
  await loadCourses();
}

async function handleDelete() {
  await ElMessageBox.confirm('确定删除该课程？', '提示');
  await deleteCourse(editId.value);
  ElMessage.success('已删除');
  showDialog.value = false;
  editId.value = null;
  form.value = { ...defaultForm };
  await loadCourses();
}

async function handleCreateSemester() {
  if (!semesterForm.value.name) return ElMessage.warning('请输入学期名称');
  const res = await createSemester(semesterForm.value);
  ElMessage.success('创建成功');
  showSemesterDialog.value = false;
  semesterForm.value = { name:'', start_date: dayjs().format('YYYY-MM-DD'), end_date: dayjs().add(4, 'month').format('YYYY-MM-DD') };
  await loadSemesters();
  // 自动选中新创建的学期
  if (res.data?.id) {
    semesterId.value = res.data.id;
    await loadCourses();
  }
}

onMounted(loadSemesters);

async function handleDeleteAll() {
  await ElMessageBox.confirm('确定删除当前学期的全部课程？此操作不可撤销！', '警告', { type: 'warning' });
  const params = semesterId.value ? { semester_id: semesterId.value } : {};
  await deleteAllCourses(params);
  ElMessage.success('全部删除成功');
  await loadCourses();
}
</script>

<style lang="scss" scoped>
.timetable { width: 100%; border-collapse: collapse; table-layout: fixed; }
.timetable th, .timetable td { border: 1px solid #ebeef5; text-align: center; height: 64px; padding: 4px; }
.timetable th { background: #f5f7fa; font-size: 13px; color: #606266; }
.time-col { width: 70px; font-size: 12px; color: #909399; }
.course-block { border-radius: 6px; padding: 4px; color: #fff; font-size: 12px; cursor: pointer; min-height: 52px; display: flex; flex-direction: column; justify-content: center; }
.course-name { font-weight: 600; font-size: 13px; }
.course-info { opacity: 0.85; margin-top: 2px; }
</style>
