from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, json

OUT = Path(r'D:\workspace\AI-HUB-PORTAL\docs\analysis\skillhub-replication-plan-20261124-v1\work')
EXCLUDE_DIRS = {'.git','node_modules','dist','build','coverage','.turbo','.secrets','.storage','tmp','.tmp','test-results','.playwright-mcp'}
EXCLUDE_FILES = {'.env','.env.local','.env.production','.env.development'}
EXCLUDE_SUFFIXES = {'.png','.jpg','.jpeg','.gif','.ico','.svg','.woff','.woff2','.ttf','.otf','.pdf','.zip','.tar','.gz','.mp4','.mp3'}

def collect(repo: Path, roots: list[str], zip_name: str):
    records=[]
    zip_path=OUT/zip_name
    with ZipFile(zip_path,'w',ZIP_DEFLATED,strict_timestamps=False) as z:
        for rel in roots:
            src=repo/rel
            if not src.exists():
                records.append({'root':rel,'status':'missing'})
                continue
            files=[src] if src.is_file() else [p for p in src.rglob('*') if p.is_file()]
            count=0
            for p in files:
                relp=p.relative_to(repo)
                if any(part in EXCLUDE_DIRS for part in relp.parts):
                    continue
                if p.name in EXCLUDE_FILES or p.suffix.lower() in EXCLUDE_SUFFIXES or p.suffix.lower() in {'.pem','.key','.p12','.pfx'}:
                    continue
                z.write(p, Path(repo.name)/relp)
                count+=1
            records.append({'root':rel,'status':'included','files':count})
    digest=hashlib.sha256(zip_path.read_bytes()).hexdigest()
    manifest={'repo':str(repo),'zip':str(zip_path),'bytes':zip_path.stat().st_size,'sha256':digest,'roots':records}
    (OUT/(zip_path.stem+'-manifest.json')).write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(manifest,ensure_ascii=False))

collect(Path(r'D:\workspace\AI-HUB-PORTAL'), ['src','tests','worker','deploy','scripts','package.json','package-lock.json','vite.config.ts','tsconfig.json','Dockerfile','.env.example','README.md','AGENTS.md','playwright.config.ts','playwright.real.config.ts'], 'portal-current-code.zip')
collect(Path(r'D:\workspace\AI-HUB-PLATFORM'), ['apps/api','apps/worker','packages','infra','.github','scripts','compose.yaml','compose.dev.yaml','compose.test.yaml','compose.production.yaml','package.json','pnpm-workspace.yaml','pnpm-lock.yaml','turbo.json','.env.example','README.md','AGENTS.md','vitest.workspace.ts','tsconfig.base.json','tsconfig.runtime.json'], 'platform-current-code.zip')
