# MaxCRM Mock Admin

一个可直接运行的 Vue 3 CRM 后台原型，内置通用 B2B 销售场景的高保真 Mock 数据。

## 功能

- 销售工作台：客户、商机、成交、任务指标，回款趋势、销售漏斗、待办和跟进动态。
- 客户管理：关键词/行业/等级/状态/负责人筛选、分页、客户详情抽屉、新增客户。
- 商机看板：阶段看板、商机筛选、拖拽推进阶段、新增商机。
- 跟进与任务：任务完成状态、类型筛选、跟进时间线、新增跟进记录。

## 本地运行

```powershell
cd lab/crm-src   # 在仓库根目录执行
npm install
npm run dev
```

默认地址：`http://localhost:5180/`

## 构建

```powershell
npm run build
npm run preview
```

## 数据位置

所有 Mock 数据集中在：

```text
src/mock/crm.ts
```

类型定义位于 `src/types/crm.ts`，阶段、状态、优先级等枚举位于 `src/constants/crm.ts`。

当前新增、拖拽和勾选只保存在页面内存中，刷新后恢复初始数据；后续可将组件内的数组操作替换为真实 API。
