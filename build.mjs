/**
 * 把《人生之书——如果》打成单文件 HTML。
 *
 *   npm install && npm run build
 *
 * 产物：
 *   index.html          统一入口（副本库）
 *   demo/life.html      同一份构建（旧链接兼容）
 *   demo/card.html      三国 · 4×4 正方形单卡
 *   demo/sanguo.html    三国 · 长页版
 *   demo/instances.html 跳转页 → life.html#copybook
 */

import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const src = join(root, 'src')

await mkdir(join(root, 'demo'), { recursive: true })

async function emit(entry, templateName, outputName) {
  const bundled = await build({
    entryPoints: [join(src, entry)],
    bundle: true,
    format: 'iife',
    target: ['es2018'],
    minify: true,
    write: false,
    legalComments: 'none',
    loader: { '.json': 'json', '.html': 'text' },
    logLevel: 'warning'
  })

  const js = bundled.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>')
  const template = await readFile(join(src, 'templates', templateName), 'utf8')
  if (!template.includes('/*__BUNDLE__*/')) {
    throw new Error(`${templateName} 里找不到 /*__BUNDLE__*/ 占位符`)
  }

  const html = template.replace('/*__BUNDLE__*/', () => js)
  const target = join(root, outputName)
  await writeFile(target, html, 'utf8')
  const kb = (Buffer.byteLength(html) / 1024).toFixed(1)
  console.log(`wrote ${outputName} (${kb} KB)`)
}

await emit('app.js', 'template.html', 'demo/sanguo.html')
await emit('card-entry.js', 'card.template.html', 'demo/card.html')
await emit('main-app.js', 'life.template.html', 'index.html')
await emit('main-app.js', 'life.template.html', 'demo/life.html')

await writeFile(join(root, 'demo/instances.html'), `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./life.html#copybook">
<title>人生之书——如果</title></head>
<body style="background:#17130f;color:#d9b98d;font-family:serif;padding:40px">
<p>正在进入《人生之书——如果》……</p>
<p><a style="color:#e6c993" href="./life.html#copybook">点这里继续</a></p>
</body></html>
`, 'utf8')
console.log('wrote demo/instances.html')
