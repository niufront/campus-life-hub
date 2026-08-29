<template>
  <div class="note-page">
    <div class="page-header">
      <h2>📝 笔记中心</h2>
      <div>
        <el-input v-model="keyword" placeholder="搜索笔记..." clearable style="width:200px;margin-right:8px" @keyup.enter="loadNotes" />
        <el-button type="primary" @click="openCreate">+ 新建笔记</el-button>
        <el-button type="danger" @click="handleDeleteAll">全部删除</el-button>
      </div>
    </div>

    <div class="note-layout">
      <!-- 左侧文件夹 -->
      <div class="folder-panel card">
        <h3>文件夹</h3>
        <div class="folder-item" :class="{ active: !activeFolder }" @click="selectFolder(null)">全部笔记</div>
        <div v-for="f in folders" :key="f.id" class="folder-item" :class="{ active: activeFolder === f.id }" @click="selectFolder(f.id)">
          📁 {{ f.name }}
          <el-button link type="danger" size="small" @click.stop="deleteFolder(f)" style="float:right">×</el-button>
        </div>
        <el-input v-model="newFolderName" placeholder="新文件夹名" size="small" style="margin-top:8px">
          <template #append><el-button @click="createFolder">添加</el-button></template>
        </el-input>
      </div>

      <!-- 中间笔记列表 -->
      <div class="note-list card">
        <div v-if="notes.length === 0" class="empty">暂无笔记</div>
        <div v-for="n in notes" :key="n.id" class="note-item" :class="{ active: activeNote?.id === n.id }" @click="selectNote(n)">
          <div class="note-title">{{ n.title }}</div>
          <div class="note-meta">{{ dayjs(n.updated_at).format('MM/DD HH:mm') }}　{{ n.tags }}</div>
        </div>
      </div>

      <!-- 右侧编辑区 -->
      <div class="editor-panel card">
        <div v-if="!activeNote" class="empty">选择或新建一篇笔记</div>
        <template v-else>
          <div class="editor-toolbar">
            <el-input v-model="activeNote.title" style="width:200px" size="small" />
            <el-input v-model="activeNote.tags" placeholder="标签(逗号分隔)" style="width:180px" size="small" />
            <el-select v-model="activeNote.folder_id" placeholder="文件夹" size="small" clearable style="width:130px">
              <el-option v-for="f in folders" :key="f.id" :label="f.name" :value="f.id" />
            </el-select>
            <el-button type="primary" size="small" @click="saveNote">保存</el-button>
            <el-button type="danger" size="small" @click="deleteNote">删除</el-button>
          </div>
          <el-input v-model="activeNote.content" type="textarea" :rows="20" placeholder="Markdown 内容..." style="margin-top:12px" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getNoteFolders, createNoteFolder, deleteNoteFolder, getNotes, getNoteById, createNote, updateNote, deleteNote as deleteNoteApi, deleteAllNotes } from '@/api/modules/note';

const folders = ref([]);
const notes = ref([]);
const activeFolder = ref(null);
const activeNote = ref(null);
const keyword = ref('');
const newFolderName = ref('');

async function loadFolders() {
  const res = await getNoteFolders();
  folders.value = res.data || [];
}

async function loadNotes() {
  const params = {};
  if (activeFolder.value) params.folder_id = activeFolder.value;
  if (keyword.value) params.keyword = keyword.value;
  const res = await getNotes(params);
  notes.value = res.data || [];
}

function selectFolder(id) {
  activeFolder.value = id;
  activeNote.value = null;
  loadNotes();
}

async function selectNote(n) {
  const res = await getNoteById(n.id);
  activeNote.value = res.data;
}

async function createFolder() {
  if (!newFolderName.value) return;
  await createNoteFolder({ name: newFolderName.value });
  newFolderName.value = '';
  ElMessage.success('创建成功');
  await loadFolders();
}

async function deleteFolder(f) {
  await ElMessageBox.confirm('删除文件夹？其中笔记不会被删除', '提示');
  await deleteNoteFolder(f.id);
  ElMessage.success('已删除');
  await loadFolders();
}

async function openCreate() {
  const res = await createNote({ title: '无标题笔记', content: '', folder_id: activeFolder.value || null });
  activeNote.value = res.data;
  await loadNotes();
}

async function saveNote() {
  await updateNote(activeNote.value.id, activeNote.value);
  ElMessage.success('已保存');
  await loadNotes();
}

async function deleteNote() {
  await ElMessageBox.confirm('确定删除？', '提示');
  await deleteNoteApi(activeNote.value.id);
  activeNote.value = null;
  ElMessage.success('已删除');
  await loadNotes();
}

onMounted(async () => {
  await loadFolders();
  await loadNotes();
});

async function handleDeleteAll() {
  await ElMessageBox.confirm('确定删除全部笔记？此操作不可撤销！', '警告', { type: 'warning' });
  await deleteAllNotes();
  ElMessage.success('全部删除成功');
  activeNote.value = null;
  await loadNotes();
}
</script>

<style lang="scss" scoped>
.note-layout { display: flex; gap: 16px; height: calc(100vh - 180px); }
.folder-panel { width: 180px; flex-shrink: 0; overflow-y: auto; h3 { font-size: 14px; margin-bottom: 8px; } }
.folder-item { padding: 8px; font-size: 13px; cursor: pointer; border-radius: 4px; &:hover { background: #f0f0f0; } &.active { background: #ecf5ff; color: #409EFF; } }
.note-list { width: 220px; flex-shrink: 0; overflow-y: auto; }
.note-item { padding: 10px; border-bottom: 1px solid #f0f0f0; cursor: pointer; &:hover { background: #f5f7fa; } &.active { background: #ecf5ff; } }
.note-title { font-size: 14px; font-weight: 500; }
.note-meta { font-size: 12px; color: #909399; margin-top: 4px; }
.editor-panel { flex: 1; overflow-y: auto; }
.editor-toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.empty { color: #C0C4CC; text-align: center; padding: 40px 0; }
</style>
