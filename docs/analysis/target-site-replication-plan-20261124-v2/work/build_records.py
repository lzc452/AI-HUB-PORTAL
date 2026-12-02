# -*- coding: utf-8 -*-
"""第二步：写入八张台账记录。"""
import json, subprocess

PLAN = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\target-site-replication-plan-20261124-v2\plan-data.json"
IDS = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\target-site-replication-plan-20261124-v2\base-ids.json"

d = json.load(open(PLAN, encoding="utf-8"))
ids = json.load(open(IDS, encoding="utf-8"))
BASE = ids["base_token"]

SECTIONS = {
    "详细任务台账": "tasks",
    "总体复刻路线": "routes",
    "阶段计划": "phasePlan",
    "模块文件映射": "mapping",
    "差异改造": "diffs",
    "问题排障": "troubles",
    "验收回归": "acceptance",
    "待补充资料": "pending",
}

SELECT_BY_TABLE = {
    "详细任务台账": {"阶段", "维度", "优先级", "状态"},
    "待补充资料": {"优先级"},
}


def run(args):
    p = subprocess.run(["lark-cli"] + args, capture_output=True, text=True, encoding="utf-8")
    if p.returncode != 0:
        print("ERR", p.stdout[:600], p.stderr[:600])
        raise SystemExit(1)
    return json.loads(p.stdout)


total = 0
for table, key in SECTIONS.items():
    if table == "详细任务台账":
        print(table, "已写入，跳过")
        total += 55
        continue
    if table in ("总体复刻路线", "阶段计划", "模块文件映射", "差异改造", "问题排障", "验收回归"):
        print(table, "已写入，跳过")
        continue
    select_fields = SELECT_BY_TABLE.get(table, set())
    rows = d[key]
    payload = []
    for r in rows:
        obj = {}
        for k, v in r.items():
            if k in select_fields:
                sv = str(v).strip()
                obj[k] = [sv] if sv else []
            else:
                obj[k] = "" if v is None else str(v)
        payload.append(obj)

    # Windows 命令行长度限制：按字符量切批，逐批提交
    chunks, cur, cur_len = [], [], 0
    for obj in payload:
        size = len(json.dumps(obj, ensure_ascii=False))
        if cur and (cur_len + size > 9000 or len(cur) >= 8):
            chunks.append(cur)
            cur, cur_len = [], 0
        cur.append(obj)
        cur_len += size
    if cur:
        chunks.append(cur)

    written = 0
    for ci, chunk in enumerate(chunks, 1):
        res = run(["base", "+record-batch-create", "--base-token", BASE,
                   "--table-id", ids["tables"][table],
                   "--json", json.dumps({"create_records": chunk}, ensure_ascii=False),
                   "--as", "user"])
        n = len(res["data"]["record_id_list"])
        written += n
        print(" ", table, "batch", ci, "/", len(chunks), "+", n)
    total += written
    print(table, "written", written, "expected", len(rows))

print("TOTAL", total)
