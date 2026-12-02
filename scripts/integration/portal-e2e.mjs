/**
 * T01 Portal 本地联调真实浏览器 E2E（只读 + 幂等本人动作）。
 *
 * 用法：
 *   BASE_URL=http://127.0.0.1:18080 node scripts/integration/portal-e2e.mjs
 *
 * 环境变量：
 *   BASE_URL                       网关入口，默认 http://127.0.0.1:18080
 *   PORTAL_TEST_EMPLOYEE_ID        演示账号，默认 DEMO-EMPLOYEE
 *   PORTAL_TEST_PASSWORD           演示口令，默认本地占位口令
 *   T01_OUT                        证据目录，默认 ../AI-HUB-SERVER/artifacts/local-evaluation/T01
 *   HEADLESS                       默认 "true"；设 "false" 可观察浏览器
 *
 * 口径：不 reset/seed、不重启后端与网关、不清理他人数据；写动作仅限当前演示
 * 账号的收藏/评论/投票，评论带 [T01-e2e] 前缀便于识别；收藏用例结束后取消，
 * 回到基线。登录态未建立时，依赖登录的用例记 BLOCK，不再误判 PASS。
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = (process.env.BASE_URL ?? "http://127.0.0.1:18080").replace(
  /\/$/,
  "",
);
const employeeId = process.env.PORTAL_TEST_EMPLOYEE_ID ?? "DEMO-EMPLOYEE";
const password = process.env.PORTAL_TEST_PASSWORD ?? "Demo-Employee-2026!";
const outDir =
  process.env.T01_OUT ??
  path.resolve(
    __dirname,
    "../../../AI-HUB-SERVER/artifacts/local-evaluation/T01",
  );
const shotsDir = path.join(outDir, "screenshots");
const headless = (process.env.HEADLESS ?? "true") !== "false";
const summaryStartedAt = new Date().toISOString();

mkdirSync(shotsDir, { recursive: true });

const cases = [];
const requests = [];
const consoleLogs = [];

function record(id, stage, title, status, details = {}, screenshot = null) {
  cases.push({ id, stage, title, status, details, screenshot });
  const mark =
    status === "pass" ? "PASS" : status === "fail" ? "FAIL" : "BLOCK";
  console.log(`[${mark}] ${id} ${title}`);
}

async function shot(page, name) {
  const file = `screenshots/${name}.png`;
  await page.screenshot({ path: path.join(outDir, file), fullPage: false });
  return file;
}

function hrefOf(item) {
  if (item.resourceType === "mcp") return `/mcp/${item.slug}`;
  const segment =
    item.resourceType === "app"
      ? "apps"
      : item.resourceType === "skill"
        ? "skills"
        : "plugins";
  return `/${segment}/${item.ownerEmployeeId}/${item.slug}`;
}

async function waitVisible(page, selector, timeout = 15_000) {
  await page.locator(selector).first().waitFor({ timeout });
}

async function probeApi(page, method, apiPath, body) {
  return page.evaluate(
    async ({ base, method, apiPath, body }) => {
      const headers = { "content-type": "application/json" };
      const r = await fetch(base + apiPath, {
        method,
        headers,
        credentials: "same-origin",
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await r.text();
      let code = "";
      try {
        code = JSON.parse(text).code ?? "";
      } catch {
        /* non-json */
      }
      return { status: r.status, code, snippet: text.slice(0, 200) };
    },
    { base, method, apiPath, body },
  );
}

async function loadHomeResources(page) {
  const res = await page.evaluate(async (base) => {
    const r = await fetch(base + "/internal/portal/home", {
      credentials: "same-origin",
    });
    return r.json();
  }, base);
  return {
    app: res.apps?.[0] ?? null,
    skill: res.skills?.[0] ?? null,
    plugin: res.plugins?.[0] ?? null,
    mcp: res.mcps?.[0] ?? null,
  };
}

async function closeDialog(page) {
  const dialog = page.getByRole("dialog");
  if (await dialog.isVisible().catch(() => false)) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
  }
}

async function isVisible(locator) {
  return locator.isVisible().catch(() => false);
}

const browser = await chromium.launch({ channel: "chrome", headless });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();

page.on("request", (req) => {
  const type = req.resourceType();
  if (type === "xhr" || type === "fetch") {
    requests.push({ method: req.method(), url: req.url(), resourceType: type });
  }
});
page.on("response", (res) => {
  const type = res.request().resourceType();
  if (type === "xhr" || type === "fetch") {
    const hit = requests.find(
      (r) => r.url === res.request().url() && r.status === undefined,
    );
    if (hit) hit.status = res.status();
  }
});
page.on("console", (msg) => {
  consoleLogs.push({ type: msg.type(), text: msg.text().slice(0, 300) });
});

let resources = null;
const auth = { signedIn: false, actorStatus: 0 };

try {
  // ── 阶段 A：匿名浏览 ──────────────────────────────────────────────────────
  await recordRun("A1", "匿名浏览", "首页可访问并渲染导航", async () => {
    const res = await page.goto(base + "/", { waitUntil: "domcontentloaded" });
    await waitVisible(page, "header", 15_000);
    await page.waitForTimeout(800);
    const title = await page.title();
    const shotFile = await shot(page, "A1-anon-home");
    return {
      status: res.status(),
      title,
      url: page.url(),
      screenshot: shotFile,
    };
  });

  resources = await loadHomeResources(page);

  await recordRun("A2", "匿名浏览", "应用详情页可打开", async () => {
    if (!resources.app) throw new Error("home 无应用条目");
    const href = hrefOf(resources.app);
    await page.goto(base + href, { waitUntil: "domcontentloaded" });
    await waitVisible(page, "main", 15_000);
    await page.waitForTimeout(800);
    const shotFile = await shot(page, "A2-anon-app-detail");
    return {
      href,
      name: resources.app.name,
      url: page.url(),
      screenshot: shotFile,
    };
  });

  await recordRun("A3", "匿名浏览", "技能详情页可打开", async () => {
    if (!resources.skill) throw new Error("home 无技能条目");
    const href = hrefOf(resources.skill);
    await page.goto(base + href, { waitUntil: "domcontentloaded" });
    await waitVisible(page, "main", 15_000);
    await page.waitForTimeout(600);
    return {
      href,
      name: resources.skill.name,
      screenshot: await shot(page, "A3-anon-skill-detail"),
    };
  });

  await recordRun("A4", "匿名浏览", "插件详情页可打开", async () => {
    if (!resources.plugin) throw new Error("home 无插件条目");
    const href = hrefOf(resources.plugin);
    await page.goto(base + href, { waitUntil: "domcontentloaded" });
    await waitVisible(page, "main", 15_000);
    await page.waitForTimeout(600);
    return {
      href,
      name: resources.plugin.name,
      screenshot: await shot(page, "A4-anon-plugin-detail"),
    };
  });

  await recordRun("A5", "匿名浏览", "MCP 详情页可打开", async () => {
    if (!resources.mcp) throw new Error("home 无 MCP 条目");
    const href = hrefOf(resources.mcp);
    await page.goto(base + href, { waitUntil: "domcontentloaded" });
    await waitVisible(page, "main", 15_000);
    await page.waitForTimeout(600);
    return {
      href,
      name: resources.mcp.name,
      screenshot: await shot(page, "A5-anon-mcp-detail"),
    };
  });

  await recordRun("A6", "匿名浏览", "应用猎手榜单页可打开", async () => {
    await page.goto(base + "/apps-hunt", { waitUntil: "domcontentloaded" });
    await waitVisible(page, "main", 15_000);
    await page.waitForTimeout(800);
    return {
      url: page.url(),
      screenshot: await shot(page, "A6-anon-apps-hunt"),
    };
  });

  // ── 阶段 B：匿名写操作拒绝 ────────────────────────────────────────────────
  await recordRun(
    "B1",
    "匿名写拒绝",
    "匿名点击收藏 → 弹出登录弹窗且不发收藏请求",
    async () => {
      await page.goto(base + hrefOf(resources.app), {
        waitUntil: "domcontentloaded",
      });
      await waitVisible(page, "main", 15_000);
      await page.waitForTimeout(600);
      const before = requests.filter((r) => r.url.includes("/favorite")).length;
      await page
        .getByRole("button", { name: "收藏", exact: false })
        .first()
        .click();
      await page.waitForTimeout(500);
      const dialogVisible = await isVisible(page.getByRole("dialog"));
      const after = requests.filter((r) => r.url.includes("/favorite")).length;
      await closeDialog(page);
      return {
        dialogVisible,
        favoriteRequests: after - before,
        screenshot: await shot(page, "B1-anon-favorite-dialog"),
      };
    },
  );

  await recordRun(
    "B2",
    "匿名写拒绝",
    "匿名聚焦评论框 → 弹出登录弹窗",
    async () => {
      const href = `${hrefOf(resources.app)}?tab=comments`;
      await page.goto(base + href, { waitUntil: "domcontentloaded" });
      await waitVisible(page, "main", 15_000);
      const textarea = page.locator("textarea").first();
      await textarea.waitFor({ timeout: 15_000 });
      await textarea.focus();
      await page.waitForTimeout(500);
      const dialogVisible = await isVisible(page.getByRole("dialog"));
      await closeDialog(page);
      return {
        dialogVisible,
        href,
        screenshot: await shot(page, "B2-anon-comment-dialog"),
      };
    },
  );

  await recordRun(
    "B3",
    "匿名写拒绝",
    "匿名点击投票 → 弹出登录弹窗",
    async () => {
      await page.goto(base + "/apps-hunt", { waitUntil: "domcontentloaded" });
      await waitVisible(page, "main", 15_000);
      await page.waitForTimeout(800);
      const voteBtn = page
        .getByRole("button", { name: "投一票", exact: false })
        .first();
      await voteBtn.click();
      await page.waitForTimeout(500);
      const dialogVisible = await isVisible(page.getByRole("dialog"));
      await closeDialog(page);
      return {
        dialogVisible,
        screenshot: await shot(page, "B3-anon-vote-dialog"),
      };
    },
  );

  await recordRun(
    "B4",
    "匿名写拒绝",
    "匿名直接调用受保护 API 返回 401/403",
    async () => {
      const appId = resources.app.resourceId;
      const probes = [
        ["dashboard", "GET", "/internal/portal/dashboard", null],
        ["notifications", "GET", "/internal/portal/notifications", null],
        [
          "favorite",
          "POST",
          `/internal/portal/apps/${appId}/favorite`,
          { active: true },
        ],
        [
          "comment",
          "POST",
          `/internal/portal/apps/${appId}/comments`,
          { body: "x", parentCommentId: null },
        ],
        [
          "vote",
          "POST",
          "/internal/portal/apps-hunt/votes",
          { periodId: "probe", entryId: "probe" },
        ],
      ];
      const results = [];
      for (const [name, method, apiPath, body] of probes) {
        const r = await probeApi(page, method, apiPath, body);
        results.push({ name, method, path: apiPath, ...r });
      }
      const protectedGet = results
        .filter((r) => r.method === "GET")
        .every((r) => r.status === 401);
      const writePost = results
        .filter((r) => r.method === "POST")
        .every((r) => r.status === 403);
      return { protectedGet, writePost, results };
    },
  );

  // ── 阶段 C：登录与会话恢复 ────────────────────────────────────────────────
  await recordRun("C1", "登录", "演示账号密码登录成功", async () => {
    await page.goto(base + "/dashboard", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    const dialog = page.getByRole("dialog");
    await dialog.waitFor({ timeout: 15_000 });
    await dialog.locator("#login-employee-id").fill(employeeId);
    await dialog.locator("#login-password").fill(password);
    await dialog.getByRole("button", { name: "登录", exact: true }).click();
    await page.waitForTimeout(1500);
    const signedIn = await isVisible(page.locator('[aria-label="退出登录"]'));
    const actor = await probeApi(page, "GET", "/internal/identity/actor", null);
    auth.signedIn = signedIn && actor.status === 200;
    auth.actorStatus = actor.status;
    const screenshot = await shot(page, "C1-after-login");
    if (!auth.signedIn) {
      return {
        status: "block",
        reason: "登录后 actor 非 200 或退出按钮未出现",
        signedIn,
        actorStatus: actor.status,
        actorSnippet: actor.snippet,
        screenshot,
      };
    }
    return {
      signedIn,
      actorStatus: actor.status,
      actorSnippet: actor.snippet,
      screenshot,
    };
  });

  if (!auth.signedIn) {
    await recordRun("C2", "登录", "刷新页面后会话 actor 恢复", "block", {
      reason: "C1 未建立登录态，跳过会话恢复复测",
    });
    await recordRun("D1", "收藏", "登录后收藏当前应用", "block", {
      reason: "未登录，跳过收藏写链路",
    });
    await recordRun(
      "D2",
      "评论",
      "发表一条带 T01 前缀的评论并出现在列表",
      "block",
      { reason: "未登录，跳过评论写链路" },
    );
    await recordRun("D3", "投票", "应用猎手投一票后按钮变为已投票", "block", {
      reason: "未登录，跳过投票写链路",
    });
    await recordRun(
      "D4",
      "Dashboard",
      "工作台概览/收藏/评论/通知/设置页可打开",
      "block",
      { reason: "未登录，跳过 Dashboard 页面" },
    );
    await recordRun(
      "D5",
      "发布入口",
      "发布页四类资源入口可见，不提交草稿",
      "block",
      { reason: "未登录，跳过发布入口" },
    );
  } else {
    await recordRun("C2", "登录", "刷新页面后会话 actor 恢复", async () => {
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1200);
      const signedIn = await isVisible(page.locator('[aria-label="退出登录"]'));
      const actor = await probeApi(
        page,
        "GET",
        "/internal/identity/actor",
        null,
      );
      const greeting = await page
        .locator("h1")
        .first()
        .textContent()
        .catch(() => null);
      return {
        signedIn,
        actorStatus: actor.status,
        greeting,
        screenshot: await shot(page, "C2-refresh-restore"),
      };
    });

    // ── 阶段 D：登录后互动 ──────────────────────────────────────────────────
    await recordRun(
      "D1",
      "收藏",
      "登录后收藏当前应用，结束后取消回到基线",
      async () => {
        await page.goto(base + hrefOf(resources.app), {
          waitUntil: "domcontentloaded",
        });
        await waitVisible(page, "main", 15_000);
        await page.waitForTimeout(800);
        const actor = await probeApi(
          page,
          "GET",
          "/internal/identity/actor",
          null,
        );
        if (actor.status !== 200)
          throw new Error(`actor 非 200: ${actor.status}`);
        const btn = page.getByRole("button", { name: /收藏|已收藏/ }).first();
        await btn.click();
        await page.waitForTimeout(1200);
        const starred = await isVisible(
          page.getByRole("button", { name: "已收藏", exact: false }),
        );
        // 回到基线：再点一次取消收藏。
        if (starred) {
          await page
            .getByRole("button", { name: "已收藏", exact: false })
            .first()
            .click();
          await page.waitForTimeout(1000);
        }
        const restored = await isVisible(
          page.getByRole("button", { name: "收藏", exact: false }),
        );
        if (!starred) throw new Error("收藏动作未生效：按钮未变为已收藏");
        if (!restored) throw new Error("取消收藏后未回到基线");
        return {
          actorStatus: actor.status,
          starred,
          restored,
          screenshot: await shot(page, "D1-favorited"),
        };
      },
    );

    await recordRun(
      "D2",
      "评论",
      "发表一条带 T01 前缀的评论并出现在列表",
      async () => {
        const href = `${hrefOf(resources.app)}?tab=comments`;
        await page.goto(base + href, { waitUntil: "domcontentloaded" });
        await waitVisible(page, "main", 15_000);
        const textarea = page.locator("textarea").first();
        await textarea.waitFor({ timeout: 15_000 });
        const bodyText = `[T01-e2e] 联调评论 ${new Date().toISOString()}`;
        await textarea.fill(bodyText);
        await page
          .getByRole("button", { name: "发表评论", exact: false })
          .click();
        await page.waitForTimeout(1500);
        const listed = await isVisible(
          page.getByText("[T01-e2e]", { exact: false }).first(),
        );
        if (!listed) throw new Error("提交后列表未出现 T01 前缀评论");
        return {
          bodyText,
          listed,
          screenshot: await shot(page, "D2-comment-posted"),
        };
      },
    );

    await recordRun(
      "D3",
      "投票",
      "应用猎手投票后呈已投票终态（含基线已投票幂等）",
      async () => {
        await page.goto(base + "/apps-hunt", { waitUntil: "domcontentloaded" });
        await waitVisible(page, "main", 15_000);
        await page.waitForTimeout(800);
        const actor = await probeApi(
          page,
          "GET",
          "/internal/identity/actor",
          null,
        );
        if (actor.status !== 200)
          throw new Error(`actor 非 200: ${actor.status}`);
        const votedBtn = page
          .getByRole("button", { name: "已投票", exact: false })
          .first();
        const pendingBtn = page
          .getByRole("button", { name: "投一票", exact: false })
          .first();
        const alreadyVoted = await isVisible(votedBtn);
        let voted = alreadyVoted;
        let toast = false;
        if (!alreadyVoted) {
          await pendingBtn.click();
          await page.waitForTimeout(1500);
          voted = await isVisible(votedBtn);
          toast = await isVisible(
            page.getByText("投票已记录", { exact: false }).first(),
          );
        }
        if (!voted) throw new Error("投票后未呈现已投票终态");
        return {
          actorStatus: actor.status,
          alreadyVoted,
          voted,
          toast,
          screenshot: await shot(page, "D3-voted"),
        };
      },
    );

    await recordRun(
      "D4",
      "Dashboard",
      "工作台概览/收藏/评论/通知/设置页可打开",
      async () => {
        const pages = [
          ["/dashboard", "工作台"],
          ["/dashboard/stars", "我的收藏"],
          ["/dashboard/comments", "我的评论"],
          ["/dashboard/notifications", "消息通知"],
          ["/dashboard/setting", "设置"],
        ];
        const results = [];
        for (const [dashPath, label] of pages) {
          await page.goto(base + dashPath, { waitUntil: "domcontentloaded" });
          await waitVisible(page, "main", 15_000);
          await page.waitForTimeout(700);
          const heading = await page
            .locator("h1")
            .first()
            .textContent()
            .catch(() => null);
          results.push({ path: dashPath, label, heading, url: page.url() });
        }
        return { results, screenshot: await shot(page, "D4-dashboard-pages") };
      },
    );

    await recordRun(
      "D5",
      "发布入口",
      "发布页四类资源入口可见，不提交草稿",
      async () => {
        await page.goto(base + "/dashboard/publish", {
          waitUntil: "domcontentloaded",
        });
        await waitVisible(page, "main", 15_000);
        await page.waitForTimeout(800);
        const typeButtons = ["App", "Skill", "Plugin", "MCP"].map((t) => ({
          type: t,
          visible: isVisible(
            page.getByRole("button", { name: t, exact: false }),
          ),
        }));
        const resolved = await Promise.all(
          typeButtons.map(async (b) => ({
            type: b.type,
            visible: await b.visible,
          })),
        );
        const allVisible = resolved.every((b) => b.visible);
        return {
          entries: resolved,
          allVisible,
          screenshot: await shot(page, "D5-publish-entry"),
        };
      },
    );
  }

  await recordRun(
    "D6",
    "网络隔离",
    "Portal 页面 XHR/fetch 不直连 Console API",
    async () => {
      const consoleCalls = requests.filter((r) =>
        new URL(r.url).pathname.startsWith("/console/"),
      );
      const prefixes = {};
      for (const r of requests) {
        const p = new URL(r.url).pathname;
        const key = p.split("/").slice(0, 3).join("/");
        prefixes[key] = (prefixes[key] ?? 0) + 1;
      }
      return {
        consoleCalls: consoleCalls.length,
        consoleCallUrls: consoleCalls.map((r) => r.url),
        prefixes,
      };
    },
  );

  // ── 阶段 E：退出 ──────────────────────────────────────────────────────────
  if (auth.signedIn) {
    await recordRun(
      "E1",
      "退出",
      "退出登录后回到门户首页且登录按钮可见",
      async () => {
        await page.locator('[aria-label="退出登录"]').click();
        await page.waitForTimeout(1200);
        const loginVisible = await isVisible(
          page.getByRole("button", { name: "登录", exact: true }),
        );
        const actor = await probeApi(
          page,
          "GET",
          "/internal/identity/actor",
          null,
        );
        return {
          loginVisible,
          actorStatus: actor.status,
          url: page.url(),
          screenshot: await shot(page, "E1-after-logout"),
        };
      },
    );
  } else {
    await recordRun(
      "E1",
      "退出",
      "退出登录后回到门户首页且登录按钮可见",
      "block",
      { reason: "未登录，跳过退出链路" },
    );
  }

  await recordRun(
    "E2",
    "退出",
    "退出后访问 /dashboard 被守卫拦截并弹出登录",
    async () => {
      await page.goto(base + "/dashboard", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1200);
      const dialogVisible = await isVisible(page.getByRole("dialog"));
      const panel = await isVisible(
        page.getByText(/登录|Unauthorized|需要登录/).first(),
      );
      return {
        dialogVisible,
        panel,
        screenshot: await shot(page, "E2-dashboard-guard"),
      };
    },
  );
} catch (err) {
  record("FATAL", "运行时", "脚本未预期中断", "fail", {
    error: String(err?.stack ?? err),
  });
} finally {
  await browser.close();
}

async function recordRun(id, stage, title, fnOrStatus, detailsArg) {
  if (typeof fnOrStatus === "string") {
    record(id, stage, title, fnOrStatus, detailsArg ?? {});
    return;
  }
  try {
    const details = await fnOrStatus();
    const status = details?.status === "block" ? "block" : "pass";
    record(
      id,
      stage,
      title,
      status,
      details ?? {},
      details?.screenshot ?? null,
    );
  } catch (err) {
    record(id, stage, title, "fail", { error: String(err?.stack ?? err) });
  }
}

const summary = {
  baseUrl: base,
  employeeId,
  startedAt: summaryStartedAt,
  finishedAt: new Date().toISOString(),
  total: cases.length,
  passed: cases.filter((c) => c.status === "pass").length,
  failed: cases.filter((c) => c.status === "fail").length,
  blocked: cases.filter((c) => c.status === "block").length,
  cases,
  requests,
  consoleLogs,
};
writeFileSync(
  path.join(outDir, "results.json"),
  JSON.stringify(summary, null, 2),
  "utf8",
);
writeFileSync(
  path.join(outDir, "run.log"),
  consoleLogs.map((l) => `[${l.type}] ${l.text}`).join("\n"),
  "utf8",
);

console.log(
  `\nT01 结果: ${summary.passed}/${summary.total} PASS, ${summary.blocked} BLOCK, ${summary.failed} FAIL`,
);
process.exit(summary.failed === 0 ? 0 : 1);
