<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  activities,
  customers,
  deals,
  revenueTrend,
  tasks
} from '@/mock/crm'
import {
  activeDealStages,
  activityTypeMap,
  dealStageMap,
  priorityMap
} from '@/constants/crm'
import { formatDateTime, formatMoney, formatShortDate } from '@/utils/format'

const router = useRouter()

const activeDeals = computed(() => deals.filter((d) => !['won', 'lost'].includes(d.stage)))
const weightedPipeline = computed(() =>
  activeDeals.value.reduce((sum, deal) => sum + (deal.amount * deal.probability) / 100, 0)
)
const wonAmount = computed(() =>
  deals.filter((d) => d.stage === 'won').reduce((sum, d) => sum + d.amount, 0)
)
const pendingTasks = computed(() => tasks.filter((t) => !t.done))

const kpis = computed(() => [
  {
    label: '客户总数',
    value: `${customers.length} 家`,
    foot: '本月新增 4 家，S/A 级占 39%',
    trend: '+12.5%',
    up: true
  },
  {
    label: '加权商机金额',
    value: formatMoney(weightedPipeline.value),
    foot: `进行中商机 ${activeDeals.value.length} 个`,
    trend: '+8.2%',
    up: true
  },
  {
    label: '本月已成交',
    value: formatMoney(wonAmount.value),
    foot: '青禾餐饮、海岳外贸已回款',
    trend: '+18.6%',
    up: true
  },
  {
    label: '待跟进任务',
    value: `${pendingTasks.value.length} 项`,
    foot: '其中高优先级 4 项，今天到期 3 项',
    trend: '需聚焦',
    up: false
  }
])

const chart = computed(() => {
  const width = 720
  const height = 248
  const padding = { top: 20, right: 18, bottom: 30, left: 52 }
  const max = 2_000_000
  const innerW = width - padding.left - padding.right
  const innerH = height - padding.top - padding.bottom
  const x = (index: number) => padding.left + (innerW * index) / (revenueTrend.length - 1)
  const y = (value: number) => padding.top + innerH - (value / max) * innerH

  const toLine = (key: 'revenue' | 'target') =>
    revenueTrend.map((point, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(point[key])}`).join(' ')

  const revenueLine = toLine('revenue')
  const targetLine = toLine('target')
  const area = `${revenueLine} L${x(revenueTrend.length - 1)},${padding.top + innerH} L${x(0)},${padding.top + innerH} Z`
  const ticks = [0, 500000, 1000000, 1500000, 2000000]

  return { width, height, x, y, revenueLine, targetLine, area, ticks }
})

const funnel = computed(() =>
  activeDealStages.map((stage) => {
    const items = deals.filter((deal) => deal.stage === stage)
    return {
      stage,
      label: dealStageMap[stage].label,
      count: items.length,
      amount: items.reduce((sum, item) => sum + item.amount, 0)
    }
  })
)

const maxFunnelCount = computed(() => Math.max(...funnel.value.map((item) => item.count), 1))

const urgentTasks = computed(() =>
  pendingTasks.value
    .slice()
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .slice(0, 6)
)

const recentActivities = computed(() => activities.slice(0, 6))

const topDeals = computed(() =>
  activeDeals.value.slice().sort((a, b) => b.amount - a.amount).slice(0, 5)
)
</script>

<template>
  <div class="crm-page">
    <div class="crm-page-head">
      <div>
        <h2 class="crm-page-title">晚上好，亦辰</h2>
        <p class="crm-page-subtitle">今天有 3 个高优先级商机动作，建议优先确认海辰和中原冷链的方案。</p>
      </div>
      <el-space>
        <el-button :icon="'Download'">导出周报</el-button>
        <el-button type="primary" :icon="'Plus'" @click="router.push('/activities')">记录跟进</el-button>
      </el-space>
    </div>

    <div class="crm-kpi-grid">
      <div v-for="item in kpis" :key="item.label" class="crm-panel crm-kpi">
        <div class="crm-kpi-label">{{ item.label }}</div>
        <div class="crm-kpi-value">{{ item.value }}</div>
        <div class="crm-kpi-foot">
          <span :class="item.up ? 'crm-up' : 'crm-down'">{{ item.trend }}</span>
          <span>{{ item.foot }}</span>
        </div>
      </div>
    </div>

    <div class="crm-grid-2">
      <section class="crm-panel">
        <div class="crm-panel-head">
          <div>
            <h3 class="crm-panel-title">年度回款趋势</h3>
            <p class="crm-panel-desc">实际回款与目标对比，单位：元</p>
          </div>
          <el-radio-group model-value="year" size="small">
            <el-radio-button value="year">2026</el-radio-button>
            <el-radio-button value="quarter">Q4</el-radio-button>
          </el-radio-group>
        </div>
        <div class="crm-chart-wrap">
          <svg :viewBox="`0 0 ${chart.width} ${chart.height}`" width="100%" role="img" aria-label="年度回款趋势图">
            <defs>
              <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#6366f1" stop-opacity="0.24" />
                <stop offset="100%" stop-color="#6366f1" stop-opacity="0.02" />
              </linearGradient>
            </defs>

            <g v-for="tick in chart.ticks" :key="tick">
              <line
                :x1="52"
                :x2="chart.width - 18"
                :y1="chart.y(tick)"
                :y2="chart.y(tick)"
                stroke="#eef0f6"
                stroke-dasharray="4 5"
              />
              <text :x="42" :y="chart.y(tick) + 4" text-anchor="end" font-size="10" fill="#98a2b3">
                {{ tick / 10000 }}万
              </text>
            </g>

            <path :d="chart.area" fill="url(#revenueArea)" />
            <path :d="chart.targetLine" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6" />
            <path :d="chart.revenueLine" fill="none" stroke="#4f46e5" stroke-width="3" stroke-linecap="round" />

            <g v-for="(point, i) in revenueTrend" :key="point.month">
              <circle :cx="chart.x(i)" :cy="chart.y(point.revenue)" r="4" fill="#fff" stroke="#4f46e5" stroke-width="2" />
              <text :x="chart.x(i)" :y="chart.height - 8" text-anchor="middle" font-size="10" fill="#98a2b3">
                {{ point.month }}
              </text>
            </g>
          </svg>
        </div>
      </section>

      <section class="crm-panel">
        <div class="crm-panel-head">
          <div>
            <h3 class="crm-panel-title">销售漏斗</h3>
            <p class="crm-panel-desc">按商机数量统计当前阶段分布</p>
          </div>
        </div>
        <div class="crm-funnel">
          <div v-for="item in funnel" :key="item.stage" class="crm-funnel-item">
            <div class="crm-funnel-label">
              <span>{{ item.label }}</span>
              <strong>{{ item.count }} 个 · {{ formatMoney(item.amount) }}</strong>
            </div>
            <div class="crm-funnel-track">
              <div
                class="crm-funnel-bar"
                :style="{ width: `${Math.max((item.count / maxFunnelCount) * 100, 10)}%` }"
              />
            </div>
          </div>
        </div>
      </section>
    </div>

    <div class="crm-grid-2">
      <section class="crm-panel">
        <div class="crm-panel-head">
          <div>
            <h3 class="crm-panel-title">高金额商机</h3>
            <p class="crm-panel-desc">按商机金额排序，点击可进入看板推进</p>
          </div>
          <el-button text type="primary" @click="router.push('/deals')">查看看板</el-button>
        </div>
        <el-table :data="topDeals" class="crm-table" style="width: 100%">
          <el-table-column label="商机 / 客户" min-width="260">
            <template #default="{ row }">
              <div class="crm-company-cell">
                <div>
                  <div class="crm-company-name">{{ row.name }}</div>
                  <div class="crm-company-sub">{{ row.customerName }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="阶段" width="110">
            <template #default="{ row }">
              <el-tag :type="dealStageMap[row.stage as keyof typeof dealStageMap].type" size="small">
                {{ dealStageMap[row.stage as keyof typeof dealStageMap].label }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="金额" width="110" align="right">
            <template #default="{ row }">
              <strong>{{ formatMoney(row.amount) }}</strong>
            </template>
          </el-table-column>
          <el-table-column label="预计成交" width="100">
            <template #default="{ row }">{{ formatShortDate(row.expectedCloseAt) }}</template>
          </el-table-column>
        </el-table>
      </section>

      <section class="crm-panel">
        <div class="crm-panel-head">
          <div>
            <h3 class="crm-panel-title">今日待办</h3>
            <p class="crm-panel-desc">按截止时间排序</p>
          </div>
          <el-button text type="primary" @click="router.push('/activities')">全部任务</el-button>
        </div>
        <div class="crm-mini-list">
          <div v-for="task in urgentTasks" :key="task.id" class="crm-mini-item">
            <el-tag :type="priorityMap[task.priority].type" size="small" effect="light">
              {{ priorityMap[task.priority].label }}
            </el-tag>
            <div class="crm-mini-main">
              <div class="crm-mini-title">{{ task.title }}</div>
              <div class="crm-mini-sub">{{ task.customerName }} · {{ formatDateTime(task.dueAt) }}</div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <section class="crm-panel">
      <div class="crm-panel-head">
        <div>
          <h3 class="crm-panel-title">最新跟进动态</h3>
          <p class="crm-panel-desc">团队最近的客户触达记录</p>
        </div>
      </div>
      <el-timeline class="crm-activity-timeline">
        <el-timeline-item
          v-for="activity in recentActivities"
          :key="activity.id"
          :timestamp="formatDateTime(activity.at)"
          placement="top"
          :color="activityTypeMap[activity.type].color"
        >
          <div class="crm-activity-title">
            <el-icon :color="activityTypeMap[activity.type].color">
              <component :is="activityTypeMap[activity.type].icon" />
            </el-icon>
            <strong>{{ activity.title }}</strong>
            <span class="crm-faint">{{ activity.customerName }}</span>
          </div>
          <p class="crm-activity-content">{{ activity.content }}</p>
          <div class="crm-activity-result">{{ activity.owner }} · {{ activity.result }}</div>
        </el-timeline-item>
      </el-timeline>
    </section>
  </div>
</template>

<style scoped>
.crm-chart-wrap {
  padding: 0 10px 12px;
}

.crm-funnel {
  display: flex;
  flex-direction: column;
  gap: 17px;
  padding: 18px;
}

.crm-funnel-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #475467;
}

.crm-funnel-label strong {
  color: #1d2939;
  white-space: nowrap;
}

.crm-funnel-track {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: #eef2f7;
}

.crm-funnel-bar {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #6366f1, #a855f7);
  transition: width 0.3s ease;
}

.crm-activity-timeline {
  padding: 8px 22px 18px;
}

.crm-activity-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
}

.crm-activity-content {
  margin: 7px 0 5px;
  color: #475467;
  font-size: 13px;
  line-height: 1.7;
}

.crm-activity-result {
  color: #98a2b3;
  font-size: 12px;
}
</style>
