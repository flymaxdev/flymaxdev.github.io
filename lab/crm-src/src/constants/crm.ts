import type {
  ActivityType,
  CustomerLevel,
  CustomerStatus,
  DealStage,
  TaskPriority
} from '@/types/crm'

export type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

export const customerStatusMap: Record<CustomerStatus, { label: string; type: TagType }> = {
  lead: { label: '新线索', type: 'info' },
  following: { label: '跟进中', type: 'primary' },
  negotiation: { label: '商务谈判', type: 'warning' },
  won: { label: '已成交', type: 'success' },
  lost: { label: '已流失', type: 'danger' }
}

export const customerStatusOptions = Object.entries(customerStatusMap).map(([value, item]) => ({
  value: value as CustomerStatus,
  label: item.label
}))

export const levelMap: Record<CustomerLevel, { label: string; type: TagType }> = {
  S: { label: 'S 战略客户', type: 'danger' },
  A: { label: 'A 重点客户', type: 'warning' },
  B: { label: 'B 成长客户', type: 'primary' },
  C: { label: 'C 普通客户', type: 'info' }
}

export const levelOptions = (Object.keys(levelMap) as CustomerLevel[]).map((value) => ({
  value,
  label: levelMap[value].label
}))

export const dealStageMap: Record<DealStage, { label: string; type: TagType }> = {
  lead: { label: '线索确认', type: 'info' },
  discovery: { label: '需求调研', type: 'primary' },
  proposal: { label: '方案报价', type: 'warning' },
  negotiation: { label: '商务谈判', type: 'danger' },
  won: { label: '赢单', type: 'success' },
  lost: { label: '输单', type: 'info' }
}

export const activeDealStages: DealStage[] = [
  'lead',
  'discovery',
  'proposal',
  'negotiation',
  'won'
]

export const activityTypeMap: Record<ActivityType, { label: string; icon: string; color: string }> = {
  call: { label: '电话', icon: 'Phone', color: '#2e90fa' },
  meeting: { label: '会议', icon: 'User', color: '#7a5af8' },
  visit: { label: '拜访', icon: 'Location', color: '#12b76a' },
  email: { label: '邮件', icon: 'Message', color: '#f79009' },
  note: { label: '记录', icon: 'EditPen', color: '#667085' }
}

export const priorityMap: Record<TaskPriority, { label: string; type: TagType }> = {
  high: { label: '高优先级', type: 'danger' },
  medium: { label: '中优先级', type: 'warning' },
  low: { label: '低优先级', type: 'info' }
}

export const ownerOptions = ['林亦辰', '周敏', '王骁', '陈雨桐', '赵启航']

export const industryOptions = [
  '企业服务',
  '物流供应链',
  '医疗器械',
  '智能制造',
  '零售连锁',
  '建筑工程',
  '教育培训',
  '新能源'
]
