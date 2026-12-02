/**
 * Portal OpenAPI 契约快照（**生成产物，禁止手改**）。
 *
 * 由 `npm run generate:api` 从服务端 OpenAPI 文档覆盖生成：
 *   `openapi-typescript http://127.0.0.1:3000/openapi.json -o src/apis/generated/portal.ts`
 *
 * 当前定位：契约记录，暂无运行时消费方。此前唯一的消费方 `@/apis/openapi`（封装
 * `openapi-fetch` 的 `portalOpenApi` 客户端）因全仓零调用方、且未接入任何真实业务页面，
 * 已于 2026-10-08 删除。本文件保留是因为：
 * 1. 它是 `generate:api` 脚本的输出锚点，删掉会让脚本配置失效；
 * 2. 纯类型声明，构建时被完全擦除，零运行时体积与tree-shake 成本；
 * 3. 记录服务端已确认的查询参数契约（当前收录 comments 一个 path），接入生成客户端时可直接复用。
 */
export interface paths {
  "/internal/portal/dashboard/comments": {
    get: {
      parameters: {
        query?: {
          view?: "replies" | "mine";
          resourceType?: "app" | "skill" | "plugin" | "mcp";
          sort?: "latest" | "oldest";
          page?: number;
          pageSize?: number;
        };
      };
      responses: { 200: { content: { "application/json": unknown } } };
    };
  };
}
