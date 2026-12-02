# -*- coding: utf-8 -*-
"""在飞书新建 Base 并导入复刻计划台账（第一步：Base + 8 张表）。"""
import json, subprocess, sys, os

CLI = "lark-cli"
PLAN = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\target-site-replication-plan-20261124-v2\plan-data.json"
OUT = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\target-site-replication-plan-20261124-v2\base-ids.json"

d = json.load(open(PLAN, encoding="utf-8"))


def sel(name, values):
    return {"name": name, "type": "select", "multiple": False,
            "options": [{"name": str(v)} for v in values if str(v).strip()]}


def txt(name):
    return {"name": name, "type": "text"}


def run(args):
    p = subprocess.run([CLI] + args, capture_output=True, text=True, encoding="utf-8")
    if p.returncode != 0:
        print("ERR", args[:3], p.stdout[:800], p.stderr[:800])
        raise SystemExit(1)
    try:
        return json.loads(p.stdout)
    except Exception:
        print("RAW", p.stdout[:800], p.stderr[:500])
        raise


def uniq(rows, k):
    return sorted({str(r.get(k, "")) for r in rows if str(r.get(k, "")).strip()})


phases = uniq(d["tasks"], "阶段")
dims = uniq(d["tasks"], "维度")
prios = uniq(d["tasks"], "优先级")
stats = uniq(d["tasks"], "状态")

SPEC = {
    "详细任务台账": [txt("编号"), sel("阶段", phases), sel("维度", dims), txt("模块"), txt("任务"),
                     txt("操作目标"), txt("输入"), txt("输出"), txt("依据来源"), txt("涉及模块/文件"),
                     txt("接口"), txt("配置"), txt("数据"), txt("环境"), txt("前置依赖"), txt("执行步骤"),
                     txt("交付物"), txt("验收标准"), txt("验证维度"), txt("风险/异常"), txt("排障方法"),
                     txt("回退方式"), sel("优先级", prios), txt("预计工作量"), txt("估算依据"),
                     sel("状态", stats), txt("负责人"), txt("备注")],
    "总体复刻路线": [txt("路线编号"), txt("阶段"), txt("路线目标"), txt("范围"), txt("入口条件"), txt("出口条件"),
                     txt("关键交付物"), txt("关联任务编号"), txt("主要风险"), txt("回退策略")],
    "阶段计划": [txt("阶段编号"), txt("阶段名称"), txt("阶段目标"), txt("范围"), txt("前置阶段"), txt("关联任务编号"),
                 txt("输入"), txt("输出"), txt("里程碑"), txt("工作量区间(人日)"), txt("估算依据"),
                 txt("验收门禁"), txt("回退点")],
    "模块文件映射": [txt("映射编号"), txt("目标模块"), txt("目标能力"), txt("目标证据"), txt("当前状态"),
                     txt("前端文件"), txt("后端文件"), txt("contracts文件"), txt("数据库/迁移"), txt("配置/部署"),
                     txt("测试文件"), txt("关联任务编号"), txt("缺口/说明")],
    "差异改造": [txt("差异编号"), txt("目标模块"), txt("目标证据"), txt("本机现状证据"), txt("状态"), txt("差异描述"),
                 txt("改造动作"), txt("关联任务编号"), txt("验收标准"), txt("风险"), txt("回退方式")],
    "问题排障": [txt("问题编号"), txt("模块"), txt("症状"), txt("触发条件"), txt("可能原因"), txt("检查顺序"),
                 txt("证据/日志/指标"), txt("关联文件"), txt("修复方向"), txt("验证方法"), txt("回退方式"),
                 txt("关联任务编号")],
    "验收回归": [txt("验收编号"), txt("目标模块"), txt("目标证据"), txt("目标页面/交互"), txt("目标接口/字段"),
                 txt("目标权限/状态"), txt("类型"), txt("前置条件"), txt("测试数据"), txt("操作步骤"), txt("预期结果"),
                 txt("权限/异常检查"), txt("状态/数据核对"), txt("关联接口"), txt("关联任务编号"), txt("自动化候选"),
                 txt("通过标准"), txt("限制/待确认")],
    "待补充资料": [txt("资料编号"), txt("缺失资料"), txt("影响模块"), txt("当前替代证据"), txt("为何不足"),
                   txt("最小所需内容"), txt("提供方"), txt("解除阻塞任务"), sel("优先级", prios), txt("状态"), txt("备注")],
}

# 1) 创建 Base（以详细任务台账为初始表）
first = STEP = "详细任务台账"
res = run(["base", "+base-create", "--name", "目标站点复刻计划与台账",
           "--table-name", first, "--fields", json.dumps(SPEC[first], ensure_ascii=False),
           "--as", "user"])
base_token = res["data"]["base"]["base_token"]
tables = {first: res["data"]["table"]["id"]}
print("BASE", base_token, tables)

# 2) 其余表
for name in ["总体复刻路线", "阶段计划", "模块文件映射", "差异改造", "问题排障", "验收回归", "待补充资料"]:
    r = run(["base", "+table-create", "--base-token", base_token, "--name", name,
             "--fields", json.dumps(SPEC[name], ensure_ascii=False), "--as", "user"])
    tables[name] = r["data"]["table"]["id"]
    print("TABLE", name, tables[name])

json.dump({"base_token": base_token, "tables": tables}, open(OUT, "w", encoding="utf-8"),
          ensure_ascii=False, indent=2)
print("DONE")
