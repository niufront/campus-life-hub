<template>
  <div class="pomodoro-page">
    <div class="page-header"><h2>⏱ 番茄钟</h2></div>

    <div class="grid-2">
      <!-- 计时器 -->
      <div class="card timer-card">
        <div class="timer-display">
          <svg viewBox="0 0 200 200" class="timer-ring">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#ebeef5" stroke-width="8" />
            <circle cx="100" cy="100" r="90" fill="none" :stroke="isRunning ? '#409EFF' : '#C0C4CC'" stroke-width="8"
              stroke-linecap="round" :stroke-dasharray="circumference" :stroke-dashoffset="dashOffset"
              transform="rotate(-90 100 100)" style="transition: stroke-dashoffset 1s linear" />
          </svg>
          <div class="timer-text">{{ displayTime }}</div>
        </div>

        <div class="timer-controls">
          <el-button v-if="!isRunning" type="primary" size="large" @click="start">
            <el-icon><VideoPlay /></el-icon> 开始专注
          </el-button>
          <el-button v-else type="warning" size="large" @click="pause">
            <el-icon><VideoPause /></el-icon> 暂停
          </el-button>
          <el-button size="large" @click="reset">重置</el-button>
        </div>

        <div class="timer-presets">
          <el-radio-group v-model="presetMinutes" :disabled="isRunning" @change="reset">
            <el-radio-button :value="15">15分钟</el-radio-button>
            <el-radio-button :value="25">25分钟</el-radio-button>
            <el-radio-button :value="45">45分钟</el-radio-button>
            <el-radio-button :value="60">60分钟</el-radio-button>
          </el-radio-group>
          <div class="custom-time">
            <span>自定义：</span>
            <el-input-number v-model="customMinutes" :min="1" :max="180" :step="5" size="small" :disabled="isRunning" style="width:100px" />
            <span>分钟</span>
            <el-button size="small" type="primary" :disabled="isRunning" @click="applyCustom" style="margin-left:4px">应用</el-button>
          </div>
        </div>
      </div>

      <!-- 统计 -->
      <div class="card">
        <h3>📊 今日专注</h3>
        <div class="stat-big">{{ todayMinutes }} 分钟</div>
        <el-divider />
        <h3>本周专注</h3>
        <div ref="weekChartRef" style="height:200px"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';

const presetMinutes = ref(25);
const customMinutes = ref(30);
const totalSeconds = ref(25 * 60);
const remainSeconds = ref(25 * 60);
const isRunning = ref(false);
const todayMinutes = ref(0);
const weekChartRef = ref(null);
let timer = null;

const circumference = 2 * Math.PI * 90;
const dashOffset = computed(() => {
  const progress = remainSeconds.value / totalSeconds.value;
  return circumference * (1 - progress);
});

const displayTime = computed(() => {
  const m = Math.floor(remainSeconds.value / 60).toString().padStart(2, '0');
  const s = (remainSeconds.value % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
});

function applyCustom() {
  presetMinutes.value = customMinutes.value;
  reset();
}

function start() {
  totalSeconds.value = presetMinutes.value * 60;
  if (remainSeconds.value <= 0) remainSeconds.value = totalSeconds.value;
  isRunning.value = true;
  timer = setInterval(() => {
    remainSeconds.value--;
    if (remainSeconds.value <= 0) {
      clearInterval(timer);
      isRunning.value = false;
      todayMinutes.value += presetMinutes.value;
      if (Notification.permission === 'granted') {
        new Notification('🍅 番茄钟完成！', { body: `已完成 ${presetMinutes.value} 分钟专注，休息一下吧` });
      }
    }
  }, 1000);
}

function pause() {
  clearInterval(timer);
  isRunning.value = false;
}

function reset() {
  clearInterval(timer);
  isRunning.value = false;
  totalSeconds.value = presetMinutes.value * 60;
  remainSeconds.value = totalSeconds.value;
}

onMounted(async () => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
  await nextTick();
  if (weekChartRef.value) {
    const chart = echarts.init(weekChartRef.value);
    const days = ['周一','周二','周三','周四','周五','周六','周日'];
    chart.setOption({
      xAxis:{ type:'category', data:days },
      yAxis:{ type:'value', name:'分钟' },
      series:[{ data:[45,60,30,90,50,0,0], type:'bar', itemStyle:{ color:'#409EFF', borderRadius:[4,4,0,0] } }]
    });
  }
});

onUnmounted(() => { if (timer) clearInterval(timer); });
</script>

<style lang="scss" scoped>
.timer-card { text-align: center; }
.timer-display { position: relative; width: 200px; height: 200px; margin: 0 auto 24px; }
.timer-ring { width: 100%; height: 100%; }
.timer-text { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); font-size: 40px; font-weight: 700; color: #303133; font-variant-numeric: tabular-nums; }
.timer-controls { display: flex; justify-content: center; gap: 12px; margin-bottom: 16px; }
.timer-presets { margin-top: 8px; }
.custom-time { display: flex; align-items: center; justify-content: center; gap: 4px; margin-top: 10px; font-size: 13px; color: #606266; }
.stat-big { font-size: 32px; font-weight: 700; color: #409EFF; text-align: center; margin: 12px 0; }
h3 { font-size: 15px; color: #303133; }
</style>

<style>
html.dark .pomodoro-page .timer-text { color: #e0e0e0 !important; }
html.dark .pomodoro-page h3 { color: #e0e0e0 !important; }
html.dark .pomodoro-page .custom-time { color: #bbb !important; }
</style>
