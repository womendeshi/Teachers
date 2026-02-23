<template>
  <view class="page">
    <view class="title">数据曲线图</view>
    <view v-if="loading" class="loading">加载中...</view>
    <view v-else-if="error" class="error">{{ error }}</view>
    <!-- 图表容器始终在 DOM 中（不用 v-else），H5 用原生 div 保证 getElementById 能取到 -->
    <view v-show="!loading && !error" class="chart-wrap">
      <!-- #ifdef H5 -->
      <div id="chartContainer" class="chart-container"></div>
      <!-- #endif -->
      <!-- #ifndef H5 -->
      <view id="chartContainer" class="chart-container"></view>
      <!-- #endif -->
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { API_BASE } from '../../utils/config.js'

const loading = ref(true)
const error = ref('')
let chartInstance = null

onMounted(() => {
  loadChart()
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleResize)
  }
  chartInstance?.dispose()
})

function handleResize() {
  chartInstance?.resize()
}

function loadChart() {
  const url = (API_BASE || '').replace(/\/$/, '') + '/api/chart-data'
  fetch(url)
    .then(res => {
      if (!res.ok) {
        const err = new Error(res.status === 404 ? '接口 404' : '请求失败 ' + res.status)
        err.status = res.status
        throw err
      }
      return res.json()
    })
    .then(res => {
      if (!res.dates || !res.series) {
        throw new Error('数据格式错误')
      }
      const dates = res.dates || []
      const series = res.series || []
      const hasData = dates.length > 0 && series.some(s => (s.data && s.data.length) > 0)
      if (!hasData) {
        error.value = '暂无数据：后端表为空或未初始化，请重启后端（会自动写入模拟数据）'
        return
      }
      loading.value = false
      nextTick(() => {
        renderChart(dates, series)
        setTimeout(() => chartInstance?.resize(), 50)
      })
    })
    .catch(e => {
      const is404 = e.status === 404 || (e.message && e.message.includes('404'))
      error.value = is404
        ? '接口 404：请确认后端已启动（mvn spring-boot:run 或 docker compose up -d），且访问地址正确'
        : '加载失败：' + (e.message || '请确保后端已启动，端口 8080')
    })
    .finally(() => {
      loading.value = false
    })
}

function renderChart(dates, series) {
  // #ifdef H5
  const el = document.getElementById('chartContainer')
  if (!el) {
    error.value = '图表容器未找到'
    return
  }
  try {
    chartInstance = echarts.init(el)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: series.map(s => s.name), bottom: 0 },
    grid: { left: '8%', right: '8%', bottom: '18%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
      axisLabel: {
        rotate: 35,
        formatter: (val) => (val && val.length >= 10 ? val.slice(5, 10) : val),
        interval: Math.max(0, Math.floor((dates.length - 1) / 8))
      }
    },
    yAxis: { type: 'value' },
    series: series.map(s => ({
      name: s.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: s.data
    }))
  }
  chartInstance.setOption(option)
  window.addEventListener('resize', handleResize)
  } catch (e) {
    error.value = '图表渲染失败：' + (e && e.message ? e.message : '')
  }
  // #endif
}
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
  min-height: 100vh;
  box-sizing: border-box;
}
.title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 24rpx;
}
.loading, .error {
  padding: 40rpx;
  text-align: center;
  color: #666;
}
.error {
  color: #e74c3c;
}
.chart-wrap {
  width: 100%;
}
.chart-container {
  width: 100%;
  height: 500rpx;
  min-height: 320px;
  background: #fff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06);
}
</style>
