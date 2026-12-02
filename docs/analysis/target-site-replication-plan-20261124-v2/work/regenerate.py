# -*- coding: utf-8 -*-
"""按统一术语重建计划文件：目标站点 / 预言书报告。"""
import json, os, shutil, csv, re
import openpyxl

SRC = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\skillhub-replication-plan-20261124-v1"
DST = r"D:\workspace\AI-HUB-PORTAL\docs\analysis\target-site-replication-plan-20261124-v2"
os.makedirs(DST, exist_ok=True)

SENT = "@@META_FILE@@"

def repl(s):
    if not isinstance(s, str):
        return s
    s = s.replace("_skillhub_meta.json", SENT)
    s = s.replace("https://www.skillhub.cn", "目标站点")
    s = s.replace("https://api.skillhub.cn", "目标站点API")
    s = s.replace("https://skillhub.cn", "目标站点")
    s = s.replace("api.skillhub.cn", "目标站点API")
    s = s.replace("www.skillhub.cn", "目标站点")
    s = s.replace("skillhub.cn", "目标站点")
    s = s.replace("SkillHub整站_REA与craft-anything双工具逆向分析报告.md", "目标站点整站_双工具预言书报告.md")
    s = s.replace("SkillHub 整站 REA 与 craft-anything 双工具逆向分析报告", "目标站点整站双工具预言书报告")
    s = s.replace("REA与craft-anything双工具逆向分析报告", "双工具预言书报告")
    s = s.replace("REA 与 craft-anything 双工具逆向分析报告", "双工具预言书报告")
    s = s.replace("双工具逆向分析报告", "双工具预言书报告")
    s = s.replace("逆向分析报告", "预言书报告")
    s = s.replace("逆向报告", "预言书报告")
    s = s.replace("SkillHub目标站", "目标站点")
    s = s.replace("SkillHub", "目标站点")
    s = s.replace("SKILLHUB", "目标站点")
    s = s.replace("skillhub", "目标站点")
    s = s.replace("目标站点目标站", "目标站点")
    s = s.replace("目标站目标站点", "目标站点")
    s = s.replace("目标站点目标站点", "目标站点")
    s = s.replace(SENT, "_skillhub_meta.json")
    # 统一“目标站”为“目标站点”（保留已有“目标站点”）
    s = re.sub(r"目标站(?!点)", "目标站点", s)
    return s

def repl_obj(o):
    if isinstance(o, str):
        return repl(o)
    if isinstance(o, list):
        return [repl_obj(x) for x in o]
    if isinstance(o, dict):
        return {repl(k): repl_obj(v) for k, v in o.items()}
    return o

NOTE = """
> **术语说明**：本文档统一以“目标站点”指代本次复刻的目标网站，不再使用其品牌名称；“预言书报告”指此前多轮形成的站点逆向分析报告（含公开双工具阶段、登录后只读阶段与写操作验证阶段）。为保持证据可追溯，少量目标站自身的字面技术标识（如包内元数据文件名）按原样保留，不参与术语替换。SkillPay、LoopForge 为已确认排除模块，不进入任何实施任务。
"""

# 1) JSON
with open(os.path.join(SRC, "plan-data.json"), "r", encoding="utf-8") as f:
    data = json.load(f)
data2 = repl_obj(data)
# 去掉 meta 中 title 的品牌
if isinstance(data2.get("meta"), dict):
    data2["meta"]["title"] = repl(str(data2["meta"].get("title", "")))
with open(os.path.join(DST, "plan-data.json"), "w", encoding="utf-8") as f:
    json.dump(data2, f, ensure_ascii=False, indent=2)

# 2) Markdown
with open(os.path.join(SRC, "SkillHub复刻总体计划与八类台账.md"), "r", encoding="utf-8") as f:
    md = f.read()
md2 = repl(md)
if NOTE.strip() not in md2:
    lines = md2.split("\n")
    idx = 0
    for i, ln in enumerate(lines):
        if ln.startswith("# "):
            idx = i + 1
            break
    lines.insert(idx, NOTE)
    md2 = "\n".join(lines)
with open(os.path.join(DST, "目标站点复刻总体计划与八类台账.md"), "w", encoding="utf-8-sig") as f:
    f.write(md2)

# 3) CSV
with open(os.path.join(SRC, "SkillHub复刻总任务表.csv"), "r", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.reader(f))
rows2 = [[repl(c) for c in r] for r in rows]
with open(os.path.join(DST, "目标站点复刻总任务表.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerows(rows2)

# 4) XLSX
wb = openpyxl.load_workbook(os.path.join(SRC, "SkillHub复刻计划与台账.xlsx"))
for ws in wb.worksheets:
    for row in ws.iter_rows():
        for cell in row:
            if isinstance(cell.value, str):
                cell.value = repl(cell.value)
wb.save(os.path.join(DST, "目标站点复刻计划与台账.xlsx"))

# 5) 校验：统计
def count_hits(p):
    t = open(p, "r", encoding="utf-8-sig").read()
    return t.count("SkillHub"), t.count("skillhub"), t.count("预言书报告"), t.count("目标站点")

print("json", count_hits(os.path.join(DST, "plan-data.json")))
print("md", count_hits(os.path.join(DST, "目标站点复刻总体计划与八类台账.md")))
print("csv", count_hits(os.path.join(DST, "目标站点复刻总任务表.csv")))
print("records", {k: len(data2[k]) for k in ("tasks","mapping","diffs","troubles","acceptance","pending","routes","phasePlan","phases")})
