export type CustomerLevel = 'S' | 'A' | 'B' | 'C'

export type CustomerStatus = 'lead' | 'following' | 'negotiation' | 'won' | 'lost'

export type DealStage =
  | 'lead'
  | 'discovery'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost'

export type ActivityType = 'call' | 'meeting' | 'visit' | 'email' | 'note'

export type TaskPriority = 'high' | 'medium' | 'low'

export interface Contact {
  id: string
  name: string
  title: string
  phone: string
  email: string
  primary?: boolean
}

export interface Customer {
  id: string
  name: string
  industry: string
  region: string
  level: CustomerLevel
  status: CustomerStatus
  owner: string
  source: string
  annualBudget: number
  employees: number
  tags: string[]
  createdAt: string
  lastContactAt: string
  nextFollowAt: string
  description: string
  contacts: Contact[]
}

export interface Deal {
  id: string
  name: string
  customerId: string
  customerName: string
  stage: DealStage
  amount: number
  probability: number
  owner: string
  expectedCloseAt: string
  products: string[]
  createdAt: string
  nextAction: string
}

export interface Activity {
  id: string
  customerId: string
  customerName: string
  type: ActivityType
  title: string
  content: string
  owner: string
  at: string
  result: string
}

export interface TaskItem {
  id: string
  title: string
  customerName: string
  dueAt: string
  priority: TaskPriority
  type: ActivityType
  done: boolean
  owner: string
}

export interface RevenuePoint {
  month: string
  revenue: number
  target: number
}
