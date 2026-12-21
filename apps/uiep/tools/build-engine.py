#!/usr/bin/env python3
"""Rebuild the public browser subset from an already-installed UIEP checkout.
No network, no package install, no runtime, no secrets. Pass apps/uiep as source.
"""
import argparse
import pathlib
import shutil
import subprocess
import tempfile

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('uiep_root',type=pathlib.Path,help='Existing UIEP apps/uiep checkout with installed dependencies')
a=p.parse_args(); root=a.uiep_root.resolve(); app=pathlib.Path(__file__).resolve().parents[1]
store=root/'node_modules/.pnpm'; esbuild=sorted(store.glob('esbuild@*/node_modules/esbuild/bin/esbuild')); zod=sorted(store.glob('zod@3.25.76/node_modules/zod'))
if len(esbuild)!=1 or len(zod)!=1: raise SystemExit('Expected installed esbuild and Zod 3.25.76; no dependencies will be downloaded.')
with tempfile.TemporaryDirectory() as d:
 work=pathlib.Path(d)
 shutil.copyfile(app/'engine-source.ts',work/'core.ts')
 shutil.copyfile(app/'public-families.ts',work/'public-families.ts')
 shutil.copyfile(app/'public-architecture.ts',work/'public-architecture.ts')
 for name in ('agent-skill-export.service.ts','prompt-renderer-export.service.ts','prompt-renderer-template.ts','mcp-server-export.service.ts','mcp-stdio-template.ts','rag-local-export.service.ts','rag-local-template.ts','harness-output-export.service.ts','harness-output-template.ts','source-project-builder.service.ts','source-project-template.ts','browser-extension-builder.service.ts','browser-extension-template.ts'):
  shutil.copyfile(root/'backend/src/services'/name,work/name)
 for name in ('engineering-draft.ts','engineering.ts'):
  shutil.copyfile(root/'apps/web/src/lib'/name,work/name)
 subprocess.run([str(esbuild[0]),str(work/'core.ts'),'--bundle','--platform=browser','--target=es2020','--format=esm','--minify','--legal-comments=inline','--alias:@uiep/agent-spec='+str(root/'packages/agent-spec/src/index.ts'),'--alias:zod='+str(zod[0]/'index.js'),'--outfile='+str(app/'engine.mjs')],check=True)
shutil.copyfile(zod[0]/'LICENSE',app/'ZOD-LICENSE.txt')
