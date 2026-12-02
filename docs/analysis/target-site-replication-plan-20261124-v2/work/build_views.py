# -*- coding: utf-8 -*-
"""第三步：建阶段看板视图 + 计划总览仪表盘。"""
import json, subprocess

IDS = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\target-site-replication-plan-20261124-v2\base-ids.json"
ids = json.load(open(IDS, encoding="utf-8"))
BASE = ids["base_token"]
T_TASK = ids["tables"]["详细任务台账"]
T_ACC = ids["tables"]["验收回归"]


def run(args, quiet=False):
    p = subprocess.run(["lark-cli"] + args, capture_output=True, text=True, encoding="utf-8")
    if p.returncode != 0:
        print("ERR", args[1:3], p.stdout[:700], p.stderr[:500])
        raise SystemExit(1)
    if not quiet:
        return json.loads(p.stdout)
    return p.stdout


# 1) Kanban 视图：按阶段分组
v = run(["base", "+view-create", "--base-token", BASE, "--table-id", T_TASK,
         "--json", json.dumps({"name": "阶段推进看板", "type": "kanban"}, ensure_ascii=False),
         "--as", "user"])
view_id = v["data"]["views"][0]["id"]
run(["base", "+view-set-group", "--base-token", BASE, "--table-id", T_TASK, "--view-id", view_id,
     "--json", json.dumps({"group_config": [{"field": "阶段", "desc": False}]}, ensure_ascii=False),
     "--as", "user"])
print("KANBAN", view_id)

# 2) 仪表盘
dash = run(["base", "+dashboard-create", "--base-token", BASE, "--name", "复刻计划总览", "--as", "user"])
did = dash["data"]["dashboard"]["dashboard_id"]
print("DASH", did)

blocks = [
    ("任务总数", "statistics", T_TASK,
     {"table_name": "详细任务台账", "count_all": True,
      "number_format": {"formatName": "digital", "precision": 0}}, (0, 0, 12, 8)),
    ("待确认任务", "statistics", T_TASK,
     {"table_name": "详细任务台账", "count_all": True,
      "filter": {"conjunction": "and", "conditions": [{"field_name": "状态", "operator": "is", "value": "待确认"}]},
      "number_format": {"formatName": "digital", "precision": 0}}, (12, 0, 12, 8)),
    ("阻塞任务", "statistics", T_TASK,
     {"table_name": "详细任务台账", "count_all": True,
      "filter": {"conjunction": "and", "conditions": [{"field_name": "状态", "operator": "is", "value": "阻塞"}]},
      "number_format": {"formatName": "digital", "precision": 0}}, (24, 0, 12, 8)),
    ("验收检查项", "statistics", T_ACC,
     {"table_name": "验收回归", "count_all": True,
      "number_format": {"formatName": "digital", "precision": 0}}, (36, 0, 12, 8)),
    ("各阶段任务数", "column", T_TASK,
     {"table_name": "详细任务台账", "count_all": True,
      "group_by": [{"field_name": "阶段", "mode": "integrated", "sort": {"type": "group", "order": "asc"}}]},
     (0, 8, 32, 24)),
    ("任务维度分布", "column", T_TASK,
     {"table_name": "详细任务台账", "count_all": True,
      "group_by": [{"field_name": "维度", "mode": "integrated"}],
      "sort": {"type": "value", "by": {"type": "count"}, "order": "desc"}}, (32, 8, 16, 12)),
    ("任务状态占比", "ring", T_TASK,
     {"table_name": "详细任务台账", "count_all": True,
      "group_by": [{"field_name": "状态", "mode": "integrated"}]}, (32, 20, 16, 12)),
]

created = []
for name, typ, tid, cfg, pos in blocks:
    r = run(["base", "+dashboard-block-create", "--base-token", BASE, "--dashboard-id", did,
             "--name", name, "--type", typ,
             "--data-config", json.dumps(cfg, ensure_ascii=False),
             "--position", json.dumps({"x": pos[0], "y": pos[1], "w": pos[2], "h": pos[3]}, ensure_ascii=False),
             "--as", "user"])
    created.append(r["data"]["block"]["block_id"])
    print("BLOCK", name, created[-1])

# 3) 布局收尾
layout = [{"block_id": b, "x": p[0], "y": p[1], "w": p[2], "h": p[3]}
          for b, (_, _, _, _, p) in zip(created, blocks)]
res = run(["base", "+dashboard-layout", "--base-token", BASE, "--dashboard-id", did,
           "--layout", json.dumps(layout, ensure_ascii=False), "--as", "user"])
print("LAYOUT", json.dumps(res["data"]["layout"], ensure_ascii=False))

ids["kanban_view"] = view_id
ids["dashboard"] = did
json.dump(ids, open(IDS, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("DONE")
