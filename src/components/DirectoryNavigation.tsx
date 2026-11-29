import Link from 'next/link'
import { Container } from './Container'
import { categories, states, getStateName } from '@/data'

export function DirectoryNavigation() {
  return (
    <Container className="space-y-12 py-16">
      {[{ id: 'categories', title: 'Browse by category', entries: categories },
        { id: 'states', title: 'Browse by state or union territory', entries: states }].map(({ id, title, entries }) => (
        <nav id={id} key={id} aria-labelledby={id + '-heading'}>
          <h2 id={id + '-heading'} className="mb-4 font-display text-2xl font-semibold">{title}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {entries.map(({ slug }) => <li key={slug}><Link href={'/' + slug} className="text-rose-900 underline">{getStateName(slug)}</Link></li>)}
          </ul>
        </nav>
      ))}
    </Container>
  )
}
