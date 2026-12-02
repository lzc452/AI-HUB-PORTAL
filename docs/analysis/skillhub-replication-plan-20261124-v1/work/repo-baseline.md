# 本机代码基线（只读记录）

- 设备：1399-IT-100158；代码以当前工作树为准，不以其他设备、公开镜像或旧快照替代。
- 前端：`D:\workspace\AI-HUB-PORTAL`；分支 `audit/fixes-20261014`；HEAD `7447bd9e233b82641323a1535781389f5e9de77e`。
- 前端工作树存在大量未提交修改，涉及 `src/apis`、`src/components`、`src/hooks`、`src/layouts`、`src/pages`、`src/store`、`src/schemas`、`src/utils`、`tests`、`vite.config.ts` 等，并有 `src/apis/home-content.ts`、`src/hooks/keys.ts`、`src/store/display-store.ts`、`src/utils/favorite.ts`、`src/utils/resource-detail.ts` 等新增文件；审计和计划必须读取实际工作树，不得回退或清理。
- 后端：`D:\workspace\AI-HUB-PLATFORM`；分支 `audit/fixes-20261014`；HEAD `46d9eef7715a80d3bdfbc36c2f709cc05c592e4c`。
- 后端工作树存在未跟踪 `SECURITY_AND_PRODUCTION_AUDIT.md`、`artifacts/`、`docs/page-deploy-design.md`；不得覆盖或清理。
- 真实 `.env`、`.secrets` 与凭据不属于读取范围；环境分析仅使用样例变量名、compose/infra 与代码引用。
- 本计划仅新增 `D:\workspace\AI-HUB-PORTAL\docs\analysis\skillhub-replication-plan-20261124-v1`，不修改业务源文件。
