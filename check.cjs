// Run with Node.js. No dependencies or network access required.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const missing = new Set()
function check(file) {
  const dir = path.join(__dirname, path.dirname(file))
  const stat = fs.statSync(path.join(__dirname, file), {throwIfNoEntry: false})
  if (!stat?.isFile() || !stat.size || !fs.readdirSync(dir).includes(path.basename(file))) {
    missing.add(file)
  }
}

const files = ['works.js', 'kitchen.js', 'app.js', 'journey.js']
for (const file of files) new vm.Script(read(file), { filename: file })
const {groups, works} = vm.runInNewContext(read('works.js') + '\n;({groups,works})', {}, {timeout: 1000})
assert.equal(groups.length, 5, '카테고리 수 확인')
assert.equal(new Set(works.map(w => w.id)).size, works.length, '작품 ID 중복')
for (const g of groups) {
  assert.equal(works.filter(w => w.cat === g.id).length, 3, g.name + ' 카드 수 확인')
}
const videos = new Set()
for (const w of works) {
  assert.ok(groups[w.cat] && w.items.length && w.title, w.id)
  for (const item of w.items) {
    assert.ok(item.key && item.caption, w.id + ' 장면 설명 확인')
    check('media/' + item.key + '.webp')
    if (item.video) {
      videos.add(item.key)
      check('media/' + item.key + '.mp4')
    }
  }
}

// The newer folio_b layout has its own shelves and full-screen case studies.
const shelves = vm.runInNewContext(read('folio_b/works.js') + '\n' + read('folio_b/journey.js').split('const levels =')[0] + '\n;shelves', {history: {}})
const ids = [...shelves].flatMap(s => s.items.map(w => w.id))
assert.equal(new Set(ids).size, ids.length)
assert.deepEqual(Array.from(shelves, s => s.name), ['BX', 'Motion', 'Graphic', 'Illustration', 'Web'])
assert.deepEqual(Array.from(shelves, s => Array.from(s.items, w => w.id)), [
  ['alley', 'farm', 'flic', 'cafe'], ['sun', 'doro', 'roumo'], ['malle', 'knotted', 'naddic'],
  ['mapo', 'sleep'], ['oimu', 'code']
])
assert.equal(ids.length, 14)
const catalog = vm.runInNewContext(read('folio_b/works.js') + '\n;works')
assert.deepEqual(Array.from(catalog, w => w.id), ids)
for (const id of ['stitch', 'book', 'lush']) {
  assert.ok(!ids.includes(id))
  assert.ok(!read('folio_b/goods.html').includes('#project/' + id))
}
for (const file of files) new vm.Script(read('folio_b/' + file), { filename: file })
for (const w of catalog) for (const item of w.items) {
  check('folio_b/media/' + item.key + '.webp')
  if (item.video) check('folio_b/media/' + item.key + '.mp4')
}
console.log('folio_b 검사 통과 · 작품 %d개', ids.length)
for (const file of ['web/farm/index.html', 'web/alley/index.html', 'web/cafe/index.html', 'web/code/index.html', 'web/flic/case.html', 'web/flic/index.html', 'web/flic/feed.webp', 'web/flic/initial.webp', 'web/flic/wordmark.webp', 'media/cafe.mp4']) check('folio_b/' + file)
const demos = ['farm', 'flic', 'lush', 'oimu']
for (const id of demos) {
  assert.ok(works.some(w => w.id === id), '웹 미리보기 작품 확인 ' + id)
  check('web/' + id + '/index.html')
}
for (const file of ['index.html', 'style.css', 'gallery.css', 'stove.webp', 'tray.webp',
  'final.webp', 'mark.svg', 'dumpling.svg', 'vendor/three.min.js', 'vendor/THREE-LICENSE.txt']) check(file)
for (const font of ['baloo-2', 'caveat', 'fredoka', 'pretendard']) {
  check('vendor/' + font + '.woff2')
  check('vendor/' + font + '-LICENSE.txt')
}
if (missing.size) {
  console.error('누락되었거나 비어 있는 파일 또는 대소문자 오류', [...missing])
  process.exitCode = 1
} else {
  console.log('검사 통과 · 작품 %d개 · 영상 %d개 · 웹 미리보기 %d개', works.length, videos.size, demos.length)
}
