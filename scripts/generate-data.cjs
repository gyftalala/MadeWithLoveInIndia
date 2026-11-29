const fs = require('node:fs/promises')
const path = require('node:path')
const { validate } = require('jsonschema')

const featured = new Set(['hike-messenger', 'snapdeal', 'oswald-labs', 'protecta'])
const types = ['company', 'nonprofit', 'institution', 'community', 'personal website', 'app', 'open source project', 'other']

function website(value) {
  if (!value) return ''
  const text = value.trim()
  if (/\s/.test(text)) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text)
    if (!url.hostname.includes('.') || url.username || url.password || /^(?!https?:\/\/)[a-z][a-z\d+.\-]*:/i.test(text)) return ''
    return url.href
  } catch {
    return ''
  }
}

function linkedIn(value, kind) {
  if (!value) return ''
  if (/^[\w.-]+$/.test(value)) return 'https://www.linkedin.com/' + kind + '/' + value + '/'
  const href = website(value)
  if (!href) return ''
  const url = new URL(href)
  return /^(?:[a-z]+\.)?linkedin\.com$/.test(url.hostname) && /^\/(?:in|company)\/[^/]+/.test(url.pathname) ? href : ''
}

function compare(a, b) {
  return Number(featured.has(b.slug)) - Number(featured.has(a.slug))
    || types.indexOf(a.type) - types.indexOf(b.type)
    || a.name.localeCompare(b.name, 'en-IN')
    || a.slug.localeCompare(b.slug, 'en-IN')
}

async function generate() {
  const schema = JSON.parse(await fs.readFile('public/schema.json', 'utf8'))
  const rows = []
  for (const file of (await fs.readdir('data')).filter(name => name.endsWith('.json'))) {
    const data = JSON.parse(await fs.readFile(path.join('data', file), 'utf8'))
    const result = validate(data, schema)
    if (!result.valid) throw new Error(file + ': ' + result.errors[0])
    const url = website(data.url)
    if (!url) console.warn(file + ': website address omitted because it is invalid')
    rows.push({ ...data, slug: file.slice(0, -5), url, logo: website(data.logo), blog: website(data.blog),
      github_username: data.github_username || data.github || '',
      linkedin_page: linkedIn(data.linkedin_page || data.linkedin, 'company'),
      linkedin_profile: linkedIn(data.linkedin_profile, 'in') })
  }
  await fs.mkdir('src/generated', { recursive: true })
  const target = 'src/generated/data.json'
  const tmp = target + '.' + process.pid
  await fs.writeFile(tmp, JSON.stringify(rows.sort(compare), null, 2) + '\n')
  await fs.rename(tmp, target)
  // Older builds generated one TSX file per listing. Remove only pages matching that generator.
  const legacy = 'src/app/[state]/[city]/(entries)/(data)'
  let folders
  try { folders = await fs.readdir(legacy, { withFileTypes: true }) }
  catch (error) { if (error.code === 'ENOENT') return; throw error }
  for (const folder of folders.filter(entry => entry.isDirectory())) {
    const page = path.join(legacy, folder.name, 'page.tsx')
    const code = await fs.readFile(page, 'utf8').catch(error => { if (error.code === 'ENOENT') return ''; throw error })
    if (code.includes('const data = JSON.parse(') && code.includes('return <CollectionPage data={data} />')) await fs.unlink(page)
  }
}

if (require.main === module) generate().catch(error => { console.error(error.message); process.exitCode = 1 })
module.exports = { website, linkedIn, compare }
