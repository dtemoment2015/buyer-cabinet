// Печатает счёт в PDF через Chrome. Данные те же, что на странице.
// Если Chrome лежит в другом месте: CHROME=/path/to/chrome npm run invoice
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const order = JSON.parse(readFileSync('src/data/order.json', 'utf8'))
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const money = (k) => (k / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2 })
const esc = (s) =>
  String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

const priced = order.items.filter((i) => i.lineTotalKopecks !== null)
const total = priced.reduce((s, i) => s + i.lineTotalKopecks, 0)
if (total !== order.totalKopecks) throw new Error(`Итог ${total} не равен ${order.totalKopecks}`)
const skipped = order.items.filter((i) => i.lineTotalKopecks === null)

const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Счёт ${order.invoice.number}</title>
<style>
@page { size: A4; margin: 16mm 14mm; }
body { font: 10pt/1.4 Arial, sans-serif; color: #111; margin: 0; }
.warn { border: 1.5pt solid #ad4216; color: #ad4216; padding: 6pt 10pt; font-weight: bold; text-align: center; }
h1 { font-size: 16pt; margin: 16pt 0 10pt; }
table { width: 100%; border-collapse: collapse; margin: 14pt 0 8pt; }
th, td { border: .6pt solid #888; padding: 4pt 5pt; vertical-align: top; text-align: left; }
th { background: #eee; } .n { text-align: right; white-space: nowrap; }
.total { text-align: right; font-size: 12pt; font-weight: bold; }
</style>
<div class="warn">УЧЕБНЫЙ СЧЁТ. ОПЛАТЕ НЕ ПОДЛЕЖИТ</div>
<h1>Счёт № ${order.invoice.number}</h1>
<div>Основание: заявка № ${order.number}</div>
<div>Плательщик: ${esc(order.payer.name)}, ИНН ${order.payer.inn}, КПП ${order.payer.kpp}, ${esc(order.payer.address)}</div>
<table><tr><th>№</th><th>Товар</th><th>Артикул</th><th class="n">Кол-во</th><th class="n">Цена, ₽</th><th class="n">Сумма, ₽</th></tr>
${priced.map((i) => `<tr><td>${i.id}</td><td>${esc(i.supplierName)}</td><td style="white-space:nowrap">${i.supplierSku}</td><td class="n">${i.quantity} ${i.unit}</td><td class="n">${money(i.unitPriceKopecks)}</td><td class="n">${money(i.lineTotalKopecks)}</td></tr>`).join('')}
</table>
<div class="total">Итого: ${money(total)} ₽</div>
<p>Позиций в счёте: ${priced.length} из ${order.items.length}. Не вошло: ${skipped.map((i) => `${esc(i.clientName)}, ${i.quantity} ${i.unit}`).join('; ')}</p>
<p>${esc(order.invoice.note)}</p></html>`

const dir = mkdtempSync(join(tmpdir(), 'invoice-'))
try {
  const page = join(dir, 'invoice.html')
  writeFileSync(page, html)
  execFileSync(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      `--user-data-dir=${join(dir, 'profile')}`,
      '--no-pdf-header-footer',
      `--print-to-pdf=${resolve('public', order.invoice.filename)}`,
      pathToFileURL(page).href,
    ],
    { stdio: 'ignore', timeout: 60000 },
  )
  console.log(`public/${order.invoice.filename}: ${priced.length} позиций, ${money(total)} ₽`)
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
