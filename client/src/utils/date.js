import dayjs from 'dayjs';

// 格式化日期
export function formatDate(date, fmt = 'YYYY-MM-DD') {
  return dayjs(date).format(fmt);
}

// 格式化日期时间
export function formatDateTime(date) {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
}

// 计算距离截止日期的倒计时文字
export function deadlineText(deadline) {
  if (!deadline) return '';
  const now = dayjs();
  const dl = dayjs(deadline);
  const diffHours = dl.diff(now, 'hour');
  const diffDays = dl.diff(now, 'day');

  if (diffHours < 0) return '已过期';
  if (diffHours < 1) return '不到1小时';
  if (diffHours < 24) return `剩余 ${diffHours} 小时`;
  if (diffDays < 7) return `剩余 ${diffDays} 天`;
  return dl.format('MM月DD日');
}

// 判断是否紧急（距截止 < 24h）
export function isUrgent(deadline) {
  if (!deadline) return false;
  return dayjs(deadline).diff(dayjs(), 'hour') < 24;
}
