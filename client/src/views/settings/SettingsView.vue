<template>
  <div class="settings-page">
    <div class="page-header"><h2>⚙️ 设置</h2></div>

    <div class="card" style="max-width:600px">
      <h3 style="margin-bottom:16px">个人信息</h3>
      <el-form :model="form" label-width="80px">
        <el-form-item label="用户名">
          <el-input :value="userStore.userInfo?.username" disabled />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="form.nickname" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </el-form-item>
      </el-form>

      <el-divider />

      <h3 style="margin-bottom:16px">外观</h3>
      <el-form label-width="80px">
        <el-form-item label="深色模式">
          <el-switch :model-value="appStore.darkMode" @change="appStore.setDarkMode" />
        </el-form-item>
      </el-form>

      <el-divider />

      <h3 style="margin-bottom:16px">账户</h3>
      <el-button type="danger" @click="handleLogout">退出登录</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';
import { useAppStore } from '@/stores/app';
import { updateProfile } from '@/api/modules/auth';

const router = useRouter();
const userStore = useUserStore();
const appStore = useAppStore();
const form = ref({ nickname: '' });

onMounted(() => {
  form.value.nickname = userStore.userInfo?.nickname || '';
});

async function handleSave() {
  await updateProfile(form.value);
  userStore.setUserInfo({ ...userStore.userInfo, nickname: form.value.nickname });
  ElMessage.success('保存成功');
}

function handleLogout() {
  userStore.logout();
  router.push('/login');
}
</script>
