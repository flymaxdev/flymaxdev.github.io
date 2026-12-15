<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { activities, customers, deals } from '@/mock/crm'
import {
  customerStatusMap,
  customerStatusOptions,
  dealStageMap,
  industryOptions,
  levelMap,
  levelOptions,
  ownerOptions
} from '@/constants/crm'
import type { Customer, CustomerLevel, CustomerStatus } from '@/types/crm'
import {
  avatarColor,
  formatDateTime,
  formatMoney,
  formatShortDate,
  initials
} from '@/utils/format'

const list = ref<Customer[]>([...customers])

const filters = reactive({
  keyword: '',
  industry: '',
  level: '',
  status: '',
  owner: ''
})

const currentPage = ref(1)
const pageSize = ref(8)

const filteredCustomers = computed(() => {
  const keyword = filters.keyword.trim().toLowerCase()
  return list.value.filter((customer) => {
    if (filters.industry && customer.industry !== filters.industry) return false
    if (filters.level && customer.level !== filters.level) return false
    if (filters.status && customer.status !== filters.status) return false
    if (filters.owner && customer.owner !== filters.owner) return false

    if (!keyword) return true
    const searchable = [
      customer.name,
      customer.id,
      customer.owner,
      customer.source,
      customer.region,
      ...customer.tags,
      ...customer.contacts.map((contact) => `${contact.name} ${contact.title} ${contact.phone}`)
    ]
      .join(' ')
      .toLowerCase()

    return searchable.includes(keyword)
  })
})

const pagedCustomers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredCustomers.value.slice(start, start + pageSize.value)
})

function resetFilters() {
  Object.assign(filters, {
    keyword: '',
    industry: '',
    level: '',
    status: '',
    owner: ''
  })
  currentPage.value = 1
}

function handleFilterChange() {
  currentPage.value = 1
}

function statusInfo(status: CustomerStatus) {
  return customerStatusMap[status]
}

function levelInfo(level: CustomerLevel) {
  return levelMap[level]
}

const drawerVisible = ref(false)
const selectedId = ref<string | null>(null)

const selectedCustomer = computed(() =>
  list.value.find((customer) => customer.id === selectedId.value) || null
)

const selectedDeals = computed(() =>
  selectedId.value ? deals.filter((deal) => deal.customerId === selectedId.value) : []
)

const selectedActivities = computed(() =>
  selectedId.value ? activities.filter((item) => item.customerId === selectedId.value).slice(0, 5) : []
)

function openDetail(customer: Customer) {
  selectedId.value = customer.id
  drawerVisible.value = true
}

const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const defaultForm = () => ({
  name: '',
  industry: industryOptions[0],
  region: '天津',
  level: 'B' as CustomerLevel,
  owner: ownerOptions[0],
  source: '手动新增',
  annualBudget: 100000,
  contactName: '',
  contactTitle: '联系人',
  phone: '',
  description: ''
})

const form = reactive(defaultForm())

const rules: FormRules = {
  name: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  contactName: [{ required: true, message: '请输入联系人姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^[\d\-+*\s]{7,20}$/, message: '电话格式不正确', trigger: 'blur' }
  ]
}

function openCreateDialog() {
  Object.assign(form, defaultForm())
  dialogVisible.value = true
}

async function submitCustomer() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      await new Promise((resolve) => setTimeout(resolve, 350))
      const now = new Date()
      const next = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
      const id = `C-${Math.floor(2000 + Math.random() * 7999)}`

      const customer: Customer = {
        id,
        name: form.name,
        industry: form.industry,
        region: form.region,
        level: form.level,
        status: 'lead',
        owner: form.owner,
        source: form.source,
        annualBudget: form.annualBudget,
        employees: 0,
        tags: ['新客户'],
        createdAt: now.toISOString().slice(0, 10),
        lastContactAt: now.toISOString(),
        nextFollowAt: next.toISOString(),
        description: form.description || '暂无客户背景描述，待首次跟进后补充。',
        contacts: [
          {
            id: `${id}-P1`,
            name: form.contactName,
            title: form.contactTitle,
            phone: form.phone,
            email: `${form.contactName ? 'contact' : 'user'}@example.com`,
            primary: true
          }
        ]
      }

      list.value.unshift(customer)
      currentPage.value = 1
      dialogVisible.value = false
      ElMessage.success('客户已加入 Mock 列表，刷新页面后会恢复初始数据')
    } finally {
      submitting.value = false
    }
  })
}
</script>

<template>
  <div class="crm-page">
    <div class="crm-page-head">
      <div>
        <h2 class="crm-page-title">客户管理</h2>
        <p class="crm-page-subtitle">共 {{ filteredCustomers.length }} 家客户，数据均为本地 Mock，可直接替换为接口。</p>
      </div>
      <el-space>
        <el-button :icon="'Upload'">导入</el-button>
        <el-button type="primary" :icon="'Plus'" @click="openCreateDialog">新增客户</el-button>
      </el-space>
    </div>

    <section class="crm-panel crm-panel-pad" style="margin-bottom: 14px">
      <div class="crm-toolbar" style="margin-bottom: 0">
        <el-input
          v-model="filters.keyword"
          class="crm-search"
          placeholder="搜索客户、联系人、标签、负责人"
          clearable
          :prefix-icon="'Search'"
          @input="handleFilterChange"
        />
        <el-select v-model="filters.industry" placeholder="行业" clearable @change="handleFilterChange">
          <el-option v-for="item in industryOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <el-select v-model="filters.level" placeholder="客户等级" clearable @change="handleFilterChange">
          <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filters.status" placeholder="客户状态" clearable @change="handleFilterChange">
          <el-option v-for="item in customerStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filters.owner" placeholder="负责人" clearable @change="handleFilterChange">
          <el-option v-for="item in ownerOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <el-button :icon="'RefreshLeft'" @click="resetFilters">重置</el-button>
      </div>
    </section>

    <section class="crm-panel">
      <el-table
        :data="pagedCustomers"
        class="crm-table"
        style="width: 100%"
        row-key="id"
        @row-click="openDetail"
      >
        <el-table-column label="客户" min-width="280">
          <template #default="{ row }">
            <div class="crm-company-cell">
              <div class="crm-avatar" :style="{ background: avatarColor(row.name) }">
                {{ initials(row.name) }}
              </div>
              <div style="min-width: 0">
                <div class="crm-company-name">{{ row.name }}</div>
                <div class="crm-company-sub">{{ row.id }} · {{ row.tags.join(' / ') }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="行业 / 区域" min-width="150">
          <template #default="{ row }">
            <div>{{ row.industry }}</div>
            <div class="crm-company-sub">{{ row.region }}</div>
          </template>
        </el-table-column>

        <el-table-column label="等级" width="112">
          <template #default="{ row }">
            <el-tag :type="levelInfo(row.level).type" size="small">{{ row.level }}</el-tag>
            <span class="crm-company-sub" style="margin-left: 6px">{{ row.employees }}人</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="104">
          <template #default="{ row }">
            <el-tag :type="statusInfo(row.status).type" size="small" effect="light">
              {{ statusInfo(row.status).label }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="负责人 / 来源" min-width="132">
          <template #default="{ row }">
            <div>{{ row.owner }}</div>
            <div class="crm-company-sub">{{ row.source }}</div>
          </template>
        </el-table-column>

        <el-table-column label="年度预算" width="112" align="right">
          <template #default="{ row }">
            <strong>{{ formatMoney(row.annualBudget) }}</strong>
          </template>
        </el-table-column>

        <el-table-column label="最近跟进" width="112">
          <template #default="{ row }">{{ formatShortDate(row.lastContactAt) }}</template>
        </el-table-column>

        <el-table-column label="下次跟进" width="112">
          <template #default="{ row }">
            <span :class="row.status === 'won' ? 'crm-faint' : 'crm-next-date'">
              {{ formatShortDate(row.nextFollowAt) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="86" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>

        <template #empty>
          <div class="crm-empty">没有符合筛选条件的客户，试试重置筛选。</div>
        </template>
      </el-table>

      <div class="crm-pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="filteredCustomers.length"
          :page-sizes="[8, 12, 20]"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </section>

    <el-drawer v-model="drawerVisible" size="540px" destroy-on-close>
      <template v-if="selectedCustomer">
        <div class="crm-detail-head">
          <div class="crm-avatar crm-detail-avatar" :style="{ background: avatarColor(selectedCustomer.name) }">
            {{ initials(selectedCustomer.name) }}
          </div>
          <div style="min-width: 0; flex: 1">
            <h3>{{ selectedCustomer.name }}</h3>
            <p>{{ selectedCustomer.id }} · {{ selectedCustomer.industry }} · {{ selectedCustomer.region }}</p>
            <el-space wrap>
              <el-tag :type="levelInfo(selectedCustomer.level).type" size="small">
                {{ levelInfo(selectedCustomer.level).label }}
              </el-tag>
              <el-tag :type="statusInfo(selectedCustomer.status).type" size="small">
                {{ statusInfo(selectedCustomer.status).label }}
              </el-tag>
              <el-tag v-for="tag in selectedCustomer.tags" :key="tag" size="small" effect="plain">{{ tag }}</el-tag>
            </el-space>
          </div>
        </div>

        <div class="crm-drawer-section">
          <h4 class="crm-drawer-title">客户概况</h4>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="负责人">{{ selectedCustomer.owner }}</el-descriptions-item>
            <el-descriptions-item label="来源">{{ selectedCustomer.source }}</el-descriptions-item>
            <el-descriptions-item label="年度预算">{{ formatMoney(selectedCustomer.annualBudget) }}</el-descriptions-item>
            <el-descriptions-item label="人员规模">{{ selectedCustomer.employees || '待补充' }} 人</el-descriptions-item>
            <el-descriptions-item label="最近跟进">{{ formatDateTime(selectedCustomer.lastContactAt) }}</el-descriptions-item>
            <el-descriptions-item label="下次跟进">{{ formatDateTime(selectedCustomer.nextFollowAt) }}</el-descriptions-item>
            <el-descriptions-item label="背景" :span="2">{{ selectedCustomer.description }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="crm-drawer-section">
          <h4 class="crm-drawer-title">联系人</h4>
          <div v-for="contact in selectedCustomer.contacts" :key="contact.id" class="crm-contact-card">
            <div class="crm-contact-head">
              <strong>{{ contact.name }} · {{ contact.title }}</strong>
              <el-tag v-if="contact.primary" type="primary" size="small">关键联系人</el-tag>
            </div>
            <div class="crm-muted crm-contact-line">{{ contact.phone }} · {{ contact.email }}</div>
          </div>
        </div>

        <div class="crm-drawer-section">
          <h4 class="crm-drawer-title">关联商机（{{ selectedDeals.length }}）</h4>
          <div v-if="selectedDeals.length" class="crm-detail-deals">
            <div v-for="deal in selectedDeals" :key="deal.id" class="crm-detail-deal">
              <div>
                <strong>{{ deal.name }}</strong>
                <p>{{ deal.nextAction }}</p>
              </div>
              <div class="crm-detail-deal-right">
                <strong>{{ formatMoney(deal.amount) }}</strong>
                <el-tag size="small" :type="dealStageMap[deal.stage].type">
                  {{ dealStageMap[deal.stage].label }}
                </el-tag>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无关联商机" :image-size="70" />
        </div>

        <div class="crm-drawer-section">
          <h4 class="crm-drawer-title">最近跟进</h4>
          <el-timeline v-if="selectedActivities.length">
            <el-timeline-item
              v-for="activity in selectedActivities"
              :key="activity.id"
              :timestamp="formatDateTime(activity.at)"
            >
              <strong>{{ activity.title }}</strong>
              <p class="crm-detail-activity">{{ activity.content }}</p>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无跟进记录" :image-size="70" />
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="dialogVisible" title="新增客户" width="620px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="92px">
        <el-form-item label="客户名称" prop="name">
          <el-input v-model="form.name" placeholder="例如：天津某某科技有限公司" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="行业">
              <el-select v-model="form.industry" style="width: 100%">
                <el-option v-for="item in industryOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="区域">
              <el-input v-model="form.region" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="客户等级">
              <el-select v-model="form.level" style="width: 100%">
                <el-option v-for="item in levelOptions" :key="item.value" :label="item.label" :value="item.value" />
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
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="来源">
              <el-input v-model="form.source" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年度预算">
              <el-input-number v-model="form.annualBudget" :min="0" :step="10000" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="联系人" prop="contactName">
              <el-input v-model="form.contactName" />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="职务">
              <el-input v-model="form.contactTitle" />
            </el-form-item>
          </el-col>
          <el-col :span="9">
            <el-form-item label="电话" prop="phone">
              <el-input v-model="form.phone" placeholder="138****0000" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="客户背景">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="记录业务现状、核心痛点、决策链等" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCustomer">保存客户</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-next-date {
  color: #b54708;
  font-weight: 700;
}

.crm-detail-head {
  display: flex;
  gap: 13px;
  padding: 0 20px 18px;
  border-bottom: 1px solid var(--crm-border);
  margin-bottom: 20px;
}

.crm-detail-avatar {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  font-size: 18px;
}

.crm-detail-head h3 {
  margin: 2px 0 6px;
  font-size: 18px;
  line-height: 1.35;
}

.crm-detail-head p {
  margin: 0 0 9px;
  color: var(--crm-text-secondary);
  font-size: 12px;
}

.crm-contact-line {
  font-size: 12px;
}

.crm-detail-deals {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.crm-detail-deal {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--crm-border);
  border-radius: 12px;
}

.crm-detail-deal p {
  margin: 5px 0 0;
  color: var(--crm-text-secondary);
  font-size: 12px;
  line-height: 1.55;
}

.crm-detail-deal-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 7px;
  white-space: nowrap;
}

.crm-detail-activity {
  margin: 5px 0 0;
  color: var(--crm-text-secondary);
  font-size: 12px;
  line-height: 1.65;
}
</style>
