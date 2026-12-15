import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: { title: '销售工作台', subtitle: '客户、商机、回款与今日跟进一览' }
        },
        {
          path: 'customers',
          name: 'customers',
          component: () => import('@/views/CustomersView.vue'),
          meta: { title: '客户管理', subtitle: '客户档案、联系人、跟进与商机聚合' }
        },
        {
          path: 'deals',
          name: 'deals',
          component: () => import('@/views/DealsView.vue'),
          meta: { title: '商机看板', subtitle: '按销售阶段推进，支持拖拽更新阶段' }
        },
        {
          path: 'activities',
          name: 'activities',
          component: () => import('@/views/ActivitiesView.vue'),
          meta: { title: '跟进与任务', subtitle: '拜访、电话、会议、待办和跟进时间线' }
        }
      ]
    }
  ]
})

export default router
