const assert = require('node:assert/strict')
const test = require('node:test')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { website, linkedIn, compare } = require('./generate-data.cjs')

test('normalizes submitted websites and both LinkedIn formats', () => {
  assert.equal(website('example.com'), 'https://example.com/')
  assert.equal(website('https://example.com/news'), 'https://example.com/news')
  assert.equal(website('not a web address'), '')
  assert.equal(website('ftp://example.com'), '')
  assert.equal(linkedIn('example', 'company'), 'https://www.linkedin.com/company/example/')
  assert.equal(linkedIn('https://www.linkedin.com/in/example/', 'in'), 'https://www.linkedin.com/in/example/')
})

test('featured group sorts first in either input order', () => {
  const featured = { slug: 'protecta', name: 'Z', type: 'company' }
  const regular = { slug: 'aaa', name: 'A', type: 'company' }
  assert.ok(compare(featured, regular) < 0)
  assert.ok(compare(regular, featured) > 0)
  assert.equal(compare(featured, featured), 0)
})

test('generator preserves quoted data and drops removed listings and old generated pages', async t => {
  const cwd = await fs.mkdtemp(path.join(os.tmpdir(), 'directory-test-'))
  t.after(() => fs.rm(cwd, {recursive: true, force: true}))
  for (const dir of ['data', 'public']) await fs.mkdir(path.join(cwd, dir))
  await fs.copyFile('public/schema.json', path.join(cwd, 'public/schema.json'))
  const source = path.join(cwd, 'data/acme.json')
  const entry = { type: 'company', name: 'Acme "Studio"', tagline: "Books for 'you'", state: 'delhi', city: 'New Delhi', url: 'example.com' }
  await fs.writeFile(source, JSON.stringify(entry))
  const page = path.join(cwd, 'src/app/[state]/[city]/(entries)/(data)/acme/page.tsx')
  await fs.mkdir(path.dirname(page), {recursive: true})
  await fs.writeFile(page, 'const data = JSON.parse("{}"); function Page() { return <CollectionPage data={data} /> }')
  const generate = () => execFileSync(process.execPath, [require.resolve('./generate-data.cjs')], {cwd})
  const output = async () => JSON.parse(await fs.readFile(path.join(cwd, 'src/generated/data.json'), 'utf8'))
  generate()
  assert.equal((await output())[0].name, entry.name)
  assert.equal((await output())[0].url, 'https://example.com/')
  await assert.rejects(fs.access(page), {code: 'ENOENT'})
  await fs.unlink(source)
  generate()
  assert.deepEqual(await output(), [])
})
