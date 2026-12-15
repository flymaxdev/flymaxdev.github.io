<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, type FormInstance } from 'element-plus'
import { activities, customers, tasks } from '@/mock/crm'
import { activityTypeMap, ownerOptions, priorityMap } from '@/constants/crm'
import type { Activity, ActivityType, TaskItem } from '@/types/crm'
import { formatDateTime } from '@/utils/format'

const taskList = ref<TaskItem[]>([...tasks])
const activityList = ref<Activity[]>([...activities])
const typeFilter = ref<ActivityType | ''>('')
const hideCompleted = ref(false)

const filteredTasks = computed(() =>
  taskList.value.filter((task) => {
    if (hideCompleted.value && task.done) return false
    if (typeFilter.value && task.type !== typeFilter.value) return false
    return true
  })
)

const filteredActivities = computed(() =>
  activityList.value.filter((item) => !typeFilter.value || item.type === typeFilter.value)
)

const pendingCount = computed(() => taskList.value.filter((task) => !task.done).length)
const highCount = computed(() => taskList.value.filter((task) => !task.done && task.priority === 'high').length)
const doneCount = computed(() => taskList.value.filter((task) => task.done).length)

function toggleTask(task: TaskItem) {
  ElMessage.success(task.done ? `已完成：${task.title}` : `已恢复待办：${task.title}`)
}

const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const defaultForm = () => ({
  customerId: customers[0]?.id || '',
  type: 'call' as ActivityType,
  title: '',
  content: '',
  result: '',
  owner: ownerOptions[0]
})

const form = reactive(defaultForm())

function openDialog() {
  Object.assign(form, defaultForm())
  dialogVisible.value = true
}

function submitActivity() {
  if (!form.title.trim() || !form.content.trim()) {
    ElMessage.warning('请填写跟进标题和内容')
    return
  }

  const customer = customers.find((item) => item.id === form.customerId)
  activityList.value.unshift({
    id: `A-${Math.floor(4000 + Math.random() * 5999)}`,
    customerId: form.customerId,
    customerName: customer?.name || '未关联客户',
    type: form.type,
    title: form.title,
    content: form.content,
    result: form.result || '待继续跟进',
    owner: form.owner,
    at: new Date().toISOString()
  })
  dialogVisible.value = false
  ElMessage.success('跟进记录已添加到时间线')
}
</script>

<template>
  <div class="crm-page">
    <div class="crm-page-head">
      <div>
        <h2 class="crm-page-title">跟进与任务</h2>
        <p class="crm-page-subtitle">用时间线还原客户触达过程，用任务清单驱动下一步动作。</p>
      </div>
      <el-button type="primary" :icon="'Plus'" @click="openDialog">记录跟进</el-button>
    </div>

    <div class="crm-kpi-grid">
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">未完成任务</div>
        <div class="crm-kpi-value">{{ pendingCount }}</div>
      </div>
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">高优先级</div>
        <div class="crm-kpi-value">{{ highCount }}</div>
      </div>
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">已完成</div>
        <div class="crm-kpi-value">{{ doneCount }}</div>
      </div>
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">跟进记录</div>
        <div class="crm-kpi-value">{{ activityList.length }}</div>
      </div>
    </div>

    <div class="crm-activity-grid">
      <section class="crm-panel">
        <div class="crm-panel-head">
          <div>
            <h3 class="crm-panel-title">待办任务</h3>
            <p class="crm-panel-desc">勾选复选框可更新完成状态</p>
          </div>
          <el-checkbox v-model="hideCompleted">隐藏已完成</el-checkbox>
        </div>

        <div class="crm-task-filters">
          <el-radio-group v-model="typeFilter" size="small">
            <el-radio-button value="">全部</el-radio-button>
            <el-radio-button v-for="(item, key) in activityTypeMap" :key="key" :value="key">
              {{ item.label }}
            </el-radio-button>
          </el-radio-group>
        </div>

        <div class="crm-task-list">
          <div v-for="task in filteredTasks" :key="task.id" class="crm-task-item" :class="{ done: task.done }">
            <el-checkbox v-model="task.done" size="large" @change="toggleTask(task)" />
            <div class="crm-task-main">
              <div class="crm-task-title">{{ task.title }}</div>
              <div class="crm-task-sub">{{ task.customerName }} · {{ formatDateTime(task.dueAt) }}</div>
            </div>
            <el-tag :type="priorityMap[task.priority].type" size="small">
              {{ priorityMap[task.priority].label }}
            </el-tag>
            <span class="crm-task-owner">{{ task.owner }}</span>
          </div>
          <el-empty v-if="!filteredTasks.length" description="当前筛选下没有任务" />
        </div>
      </section>

      <section class="crm-panel">
        <div class="crm-panel-head">
          <div>
            <h3 class="crm-panel-title">跟进时间线</h3>
            <p class="crm-panel-desc">电话、会议、拜访、邮件和关键备注</p>
          </div>
        </div>

        <el-timeline class="crm-activity-timeline">
          <el-timeline-item
            v-for="activity in filteredActivities"
            :key="activity.id"
            :timestamp="formatDateTime(activity.at)"
            placement="top"
            :color="activityTypeMap[activity.type].color"
          >
            <div class="crm-activity-card">
              <div class="crm-activity-head">
                <el-icon :color="activityTypeMap[activity.type].color" size="17">
                  <component :is="activityTypeMap[activity.type].icon" />
                </el-icon>
                <strong>{{ activity.title }}</strong>
                <el-tag size="small" effect="plain">{{ activityTypeMap[activity.type].label }}</el-tag>
              </div>
              <div class="crm-activity-customer">{{ activity.customerName }}</div>
              <p>{{ activity.content }}</p>
              <div class="crm-activity-result">{{ activity.owner }} · {{ activity.result }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </section>
    </div>

    <el-dialog v-model="dialogVisible" title="记录跟进" width="580px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="92px">
        <el-form-item label="所属客户" required>
          <el-select v-model="form.customerId" filterable style="width: 100%">
            <el-option v-for="customer in customers" :key="customer.id" :label="customer.name" :value="customer.id" />
          </el-select>
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="跟进方式">
              <el-select v-model="form.type" style="width: 100%">
                <el-option
                  v-for="(item, key) in activityTypeMap"
                  :key="key"
                  :label="item.label"
                  :value="key"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-select v-model="form.owner" style="width: 100%">
                <el-option v-for="item in ownerOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="跟进标题" required>
          <el-input v-model="form.title" placeholder="例如：确认最终报价和实施排期" />
        </el-form-item>
        <el-form-item label="跟进内容" required>
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="记录客户反馈、异议、决策变化等" />
        </el-form-item>
        <el-form-item label="下一步结果">
          <el-input v-model="form.result" placeholder="例如：周五前发送正式方案" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitActivity">保存记录</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-activity-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 14px;
}

.crm-task-filters {
  padding: 0 18px 12px;
}

.crm-task-list {
  padding: 0 10px 12px;
}

.crm-task-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 10px;
  border-top: 1px solid #f0f2f7;
}

.crm-task-item.done .crm-task-title {
  color: #98a2b3;
  text-decoration: line-through;
}

.crm-task-main {
  min-width: 0;
  flex: 1;
}

.crm-task-title {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.5;
}

.crm-task-sub {
  margin-top: 3px;
  color: #98a2b3;
  font-size: 12px;
}

.crm-task-owner {
  width: 52px;
  color: #667085;
  font-size: 12px;
  text-align: right;
}

.crm-activity-timeline {
  padding: 8px 20px 18px;
  max-height: 720px;
  overflow-y: auto;
}

.crm-activity-card {
  padding: 12px 13px;
  border: 1px solid #e7eaf2;
  border-radius: 13px;
  background: #fbfcff;
}

.crm-activity-head {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.crm-activity-customer {
  margin: 5px 0 7px;
  color: #4f46e5;
  font-size: 12px;
  font-weight: 700;
}

.crm-activity-card p {
  margin: 0 0 8px;
  color: #475467;
  font-size: 12px;
  line-height: 1.7;
}

.crm-activity-result {
  color: #98a2b3;
  font-size: 11px;
}

@media (max-width: 1100px) {
  .crm-activity-grid {
    grid-template-columns: 1fr;
  }
}
</style>
