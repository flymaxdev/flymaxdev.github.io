<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { currentUser } from '@/mock/crm'

const route = useRoute()
const router = useRouter()
const collapsed = ref(false)
const mobileOpen = ref(false)
const isMobile = ref(false)

const activeMenu = computed(() => route.path)
const pageTitle = computed(() => (route.meta.title as string) || 'MaxCRM')
const pageSubtitle = computed(() => (route.meta.subtitle as string) || '')

const menus = [
  { path: '/', label: '销售工作台', icon: 'Odometer' },
  { path: '/customers', label: '客户管理', icon: 'OfficeBuilding' },
  { path: '/deals', label: '商机看板', icon: 'TrendCharts' },
  { path: '/activities', label: '跟进与任务', icon: 'Calendar' }
]

function updateViewport() {
  isMobile.value = window.innerWidth <= 900
  if (!isMobile.value) mobileOpen.value = false
}

function go(path: string) {
  router.push(path)
  mobileOpen.value = false
}

onMounted(() => window.addEventListener('resize', updateViewport))
onBeforeUnmount(() => window.removeEventListener('resize', updateViewport))
updateViewport()
</script>

<template>
  <el-container class="crm-layout">
    <el-aside v-if="!isMobile" :width="collapsed ? '76px' : '232px'" class="crm-sidebar">
      <div class="crm-brand" :class="{ collapsed }">
        <div class="crm-brand-mark">M</div>
        <div v-if="!collapsed" class="crm-brand-text">
          <strong>MaxCRM</strong>
          <span>Sales Workspace</span>
        </div>
      </div>

      <el-menu
        :default-active="activeMenu"
        :collapse="collapsed"
        class="crm-menu"
        @select="go"
      >
        <el-menu-item v-for="item in menus" :key="item.path" :index="item.path">
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ item.label }}</template>
        </el-menu-item>
      </el-menu>

      <div v-if="!collapsed" class="crm-sidebar-card">
        <span class="crm-sidebar-kicker">本周销售目标</span>
        <strong>¥186万 / ¥220万</strong>
        <el-progress :percentage="84" :stroke-width="7" color="#8b5cf6" />
        <p>按当前商机加权预测，预计还差 2 个高概率订单。</p>
      </div>
    </el-aside>

    <el-drawer v-if="isMobile" v-model="mobileOpen" direction="ltr" size="260px" :with-header="false">
      <div class="crm-mobile-sidebar">
        <div class="crm-brand">
          <div class="crm-brand-mark">M</div>
          <div class="crm-brand-text">
            <strong>MaxCRM</strong>
            <span>Sales Workspace</span>
          </div>
        </div>
        <el-menu :default-active="activeMenu" class="crm-menu" @select="go">
          <el-menu-item v-for="item in menus" :key="item.path" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.label }}</template>
          </el-menu-item>
        </el-menu>
      </div>
    </el-drawer>

    <el-container class="crm-main-container">
      <el-header class="crm-header" height="68px">
        <div class="crm-header-left">
          <el-button text class="crm-collapse-btn" @click="isMobile ? (mobileOpen = true) : (collapsed = !collapsed)">
            <el-icon size="20"><Fold v-if="!collapsed && !isMobile" /><Expand v-else /><Menu v-if="isMobile" /></el-icon>
          </el-button>
          <div>
            <h1 class="crm-header-title">{{ pageTitle }}</h1>
            <p class="crm-header-subtitle">{{ pageSubtitle }}</p>
          </div>
        </div>

        <div class="crm-header-right">
          <el-input
            class="crm-global-search"
            placeholder="搜索客户、商机、联系人"
            clearable
            :prefix-icon="'Search'"
          />
          <el-button type="primary" :icon="'Plus'" @click="go('/customers')">新增客户</el-button>
          <el-badge :value="3" class="crm-bell">
            <el-button circle :icon="'Bell'" />
          </el-badge>
          <el-dropdown>
            <div class="crm-user">
              <div class="crm-user-avatar">{{ currentUser.avatarText }}</div>
              <div class="crm-user-meta">
                <strong>{{ currentUser.name }}</strong>
                <span>{{ currentUser.role }}</span>
              </div>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人设置</el-dropdown-item>
                <el-dropdown-item>通知偏好</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="crm-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.crm-layout {
  width: 100%;
  height: 100%;
}

.crm-sidebar {
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #111827 0%, #172033 100%);
  color: #e5e7eb;
  transition: width 0.22s ease;
  overflow: hidden;
}

.crm-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  height: 68px;
  padding: 0 20px;
  flex: 0 0 68px;
}

.crm-brand.collapsed {
  justify-content: center;
  padding: 0;
}

.crm-brand-mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1, #a855f7);
  color: #fff;
  font-weight: 900;
  box-shadow: 0 10px 22px rgba(99, 102, 241, 0.35);
}

.crm-brand-text {
  display: flex;
  flex-direction: column;
  white-space: nowrap;
}

.crm-brand-text strong {
  font-size: 16px;
  letter-spacing: -0.01em;
}

.crm-brand-text span {
  margin-top: 2px;
  color: #94a3b8;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.crm-menu {
  flex: 1;
  border-right: 0;
  background: transparent;
  padding: 8px 12px;
}

.crm-menu :deep(.el-menu-item) {
  height: 46px;
  margin: 4px 0;
  border-radius: 12px;
  color: #b8c0d0;
}

.crm-menu :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

.crm-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #fff;
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.28);
}

.crm-menu :deep(.el-menu--collapse .el-menu-item) {
  margin: 4px auto;
}

.crm-sidebar-card {
  margin: 12px;
  padding: 15px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.06);
}

.crm-sidebar-kicker {
  display: block;
  color: #aeb8c8;
  font-size: 11px;
}

.crm-sidebar-card strong {
  display: block;
  margin: 7px 0 11px;
  font-size: 15px;
}

.crm-sidebar-card p {
  margin: 10px 0 0;
  color: #9aa5b8;
  font-size: 11px;
  line-height: 1.6;
}

.crm-main-container {
  min-width: 0;
  background: var(--crm-bg);
}

.crm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid var(--crm-border);
  backdrop-filter: blur(14px);
}

.crm-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.crm-collapse-btn {
  color: #475467;
}

.crm-header-title {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.crm-header-subtitle {
  margin: 2px 0 0;
  color: var(--crm-text-secondary);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.crm-header-right {
  display: flex;
  align-items: center;
  gap: 11px;
}

.crm-global-search {
  width: 230px;
}

.crm-bell {
  display: inline-flex;
}

.crm-user {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 8px;
  border-radius: 12px;
  cursor: pointer;
}

.crm-user:hover {
  background: #f3f4f6;
}

.crm-user-avatar {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  color: #fff;
  font-weight: 800;
  background: linear-gradient(135deg, #0ea5e9, #4f46e5);
}

.crm-user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.crm-user-meta strong {
  font-size: 13px;
}

.crm-user-meta span {
  color: var(--crm-text-secondary);
  font-size: 11px;
}

.crm-content {
  padding: 0;
  overflow: hidden;
}

.crm-mobile-sidebar {
  height: 100%;
  background: #111827;
  padding-top: 4px;
}

@media (max-width: 1100px) {
  .crm-global-search {
    display: none;
  }

  .crm-user-meta {
    display: none;
  }
}

@media (max-width: 720px) {
  .crm-header {
    padding: 0 12px;
  }

  .crm-header-subtitle {
    display: none;
  }

  .crm-header-right .el-button--primary {
    display: none;
  }
}
</style>
