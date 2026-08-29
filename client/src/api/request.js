import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';

const service = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 请求拦截：自动注入 Token
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截：统一错误处理
service.interceptors.response.use(
  (res) => {
    if (res.data.code !== 200) {
      ElMessage.error(res.data.message || '请求失败');
      return Promise.reject(res.data);
    }
    return res.data;
  },
  (err) => {
    const msg = err.response?.data?.message || '网络错误';
    ElMessage.error(msg);
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      router.push('/login');
    }
    return Promise.reject(err);
  }
);

export default service;
