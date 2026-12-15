<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { customers, deals } from '@/mock/crm'
import { activeDealStages, dealStageMap, ownerOptions } from '@/constants/crm'
import type { Deal, DealStage } from '@/types/crm'
import { formatMoney, formatShortDate } from '@/utils/format'

const list = ref<Deal[]>([...deals])
const keyword = ref('')
const owner = ref('')
const dragId = ref<string | null>(null)
const dragOverStage = ref<DealStage | ''>('')

const filteredDeals = computed(() => {
  const word = keyword.value.trim().toLowerCase()
  return list.value.filter((deal) => {
    if (owner.value && deal.owner !== owner.value) return false
    if (!word) return true
    return `${deal.name} ${deal.customerName} ${deal.products.join(' ')}`.toLowerCase().includes(word)
  })
})

const summary = computed(() => {
  const active = list.value.filter((deal) => !['won', 'lost'].includes(deal.stage))
  const weighted = active.reduce((sum, deal) => sum + (deal.amount * deal.probability) / 100, 0)
  const closing = active.filter((deal) => deal.expectedCloseAt <= '2026-12-31')
  return {
    amount: active.reduce((sum, deal) => sum + deal.amount, 0),
    weighted,
    closingAmount: closing.reduce((sum, deal) => sum + deal.amount, 0),
    closingCount: closing.length
  }
})

function dealsByStage(stage: DealStage) {
  return filteredDeals.value.filter((deal) => deal.stage === stage)
}

function onDragStart(id: string) {
  dragId.value = id
}

function onDragOver(stage: DealStage) {
  dragOverStage.value = stage
}

function onDragLeave() {
  dragOverStage.value = ''
}

function onDrop(stage: DealStage) {
  if (!dragId.value) return
  const deal = list.value.find((item) => item.id === dragId.value)
  if (deal && deal.stage !== stage) {
    deal.stage = stage
    if (stage === 'won') deal.probability = 100
    if (stage === 'lead') deal.probability = Math.min(deal.probability, 25)
    ElMessage.success(`「${deal.name}」已移动到${dealStageMap[stage].label}`)
  }
  dragId.value = null
  dragOverStage.value = ''
}

const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const defaultForm = () => ({
  customerId: customers[0]?.id || '',
  name: '',
  amount: 100000,
  stage: 'lead' as DealStage,
  probability: 20,
  owner: ownerOptions[0],
  expectedCloseAt: '2027-01-31'
})

const form = reactive(defaultForm())

const rules: FormRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  name: [{ required: true, message: '请输入商机名称', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入商机金额', trigger: 'blur' }]
}

function openDialog() {
  Object.assign(form, defaultForm())
  dialogVisible.value = true
}

async function submitDeal() {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (!valid) return
    const customer = customers.find((item) => item.id === form.customerId)
    const id = `D-${Math.floor(3000 + Math.random() * 6999)}`
    list.value.unshift({
      id,
      name: form.name,
      customerId: form.customerId,
      customerName: customer?.name || '未关联客户',
      stage: form.stage,
      amount: form.amount,
      probability: form.probability,
      owner: form.owner,
      expectedCloseAt: form.expectedCloseAt,
      products: ['待补充产品'],
      createdAt: new Date().toISOString().slice(0, 10),
      nextAction: '安排首次需求沟通，补充决策链和竞争信息'
    })
    dialogVisible.value = false
    ElMessage.success('商机已加入看板')
  })
}
</script>

<template>
  <div class="crm-page">
    <div class="crm-page-head">
      <div>
        <h2 class="crm-page-title">商机看板</h2>
        <p class="crm-page-subtitle">拖拽卡片即可更新销售阶段，刷新后恢复 Mock 初始状态。</p>
      </div>
      <el-button type="primary" :icon="'Plus'" @click="openDialog">新增商机</el-button>
    </div>

    <div class="crm-kpi-grid">
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">进行中商机金额</div>
        <div class="crm-kpi-value">{{ formatMoney(summary.amount) }}</div>
        <div class="crm-kpi-foot"><span>未扣减赢单概率</span></div>
      </div>
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">加权预测金额</div>
        <div class="crm-kpi-value">{{ formatMoney(summary.weighted) }}</div>
        <div class="crm-kpi-foot"><span class="crm-up">按 probability 计算</span></div>
      </div>
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">12 月预计成交</div>
        <div class="crm-kpi-value">{{ formatMoney(summary.closingAmount) }}</div>
        <div class="crm-kpi-foot"><span>{{ summary.closingCount }} 个商机待推进</span></div>
      </div>
      <div class="crm-panel crm-kpi">
        <div class="crm-kpi-label">看板阶段</div>
        <div class="crm-kpi-value">{{ activeDealStages.length }} 列</div>
        <div class="crm-kpi-foot"><span>线索 → 调研 → 报价 → 谈判 → 赢单</span></div>
      </div>
    </div>

    <section class="crm-panel crm-panel-pad">
      <div class="crm-toolbar" style="margin-bottom: 14px">
        <el-input
          v-model="keyword"
          class="crm-search"
          placeholder="搜索商机、客户或产品"
          clearable
          :prefix-icon="'Search'"
        />
        <el-select v-model="owner" placeholder="负责人" clearable>
          <el-option v-for="item in ownerOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <div class="crm-spacer" />
        <el-tag type="info" effect="plain">共 {{ filteredDeals.length }} 个商机</el-tag>
      </div>

      <div class="crm-kanban">
        <div
          v-for="stage in activeDealStages"
          :key="stage"
          class="crm-kanban-col"
          :class="{ 'is-over': dragOverStage === stage }"
          @dragover.prevent="onDragOver(stage)"
          @dragleave="onDragLeave"
          @drop.prevent="onDrop(stage)"
        >
          <div class="crm-kanban-head">
            <span>{{ dealStageMap[stage].label }}</span>
            <el-tag size="small" round>{{ dealsByStage(stage).length }}</el-tag>
          </div>

          <div class="crm-kanban-cards">
            <article
              v-for="deal in dealsByStage(stage)"
              :key="deal.id"
              class="crm-deal-card"
              draggable="true"
              @dragstart="onDragStart(deal.id)"
            >
              <div class="crm-deal-title">{{ deal.name }}</div>
              <div class="crm-deal-customer">{{ deal.customerName }}</div>

              <div class="crm-progress">
                <el-progress
                  :percentage="deal.probability"
                  :stroke-width="5"
                  :color="dealStageMap[deal.stage].type === 'success' ? '#12b76a' : '#6366f1'"
                />
              </div>

              <div class="crm-deal-meta">
                <span class="crm-deal-amount">{{ formatMoney(deal.amount) }}</span>
                <el-tag size="small" :type="dealStageMap[deal.stage].type">
                  {{ deal.probability }}%
                </el-tag>
              </div>

              <div class="crm-deal-foot">
                <span>{{ deal.owner }}</span>
                <span>{{ formatShortDate(deal.expectedCloseAt) }}</span>
              </div>
              <p class="crm-deal-next">{{ deal.nextAction }}</p>
            </article>

            <div v-if="!dealsByStage(stage).length" class="crm-empty" style="padding: 22px 0">
              拖拽商机到这里
            </div>
          </div>
        </div>
      </div>
    </section>

    <el-dialog v-model="dialogVisible" title="新增商机" width="580px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-form-item label="所属客户" prop="customerId">
          <el-select v-model="form.customerId" filterable style="width: 100%">
            <el-option v-for="customer in customers" :key="customer.id" :label="customer.name" :value="customer.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="商机名称" prop="name">
          <el-input v-model="form.name" placeholder="例如：CRM 二期与数据集成项目" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="金额" prop="amount">
              <el-input-number v-model="form.amount" :min="0" :step="10000" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="赢单概率">
              <el-slider v-model="form.probability" show-input :min="0" :max="100" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="阶段">
              <el-select v-model="form.stage" style="width: 100%">
                <el-option
                  v-for="stage in activeDealStages"
                  :key="stage"
                  :label="dealStageMap[stage].label"
                  :value="stage"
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
        <el-form-item label="预计成交">
          <el-date-picker v-model="form.expectedCloseAt" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDeal">创建商机</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-deal-next {
  margin: 9px 0 0;
  padding-top: 9px;
  border-top: 1px dashed #e4e7ec;
  color: #667085;
  font-size: 11px;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
