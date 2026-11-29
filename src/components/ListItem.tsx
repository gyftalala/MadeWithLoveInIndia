'use client'

import { useState } from 'react'
import { slugify } from '@/data'
import Link from 'next/link'

type Listing = { slug: string; state: string; city: string; name: string; tagline: string; url: string; logo: string; github_username: string }

export function ListItem({ item }: { item: Listing }) {
  const sources = [
    item.logo,
    item.github_username && 'https://github.com/' + encodeURIComponent(item.github_username) + '.png?size=100',
    item.url && new URL('/favicon.ico', item.url).href,
  ].filter(Boolean)
  const [index, setIndex] = useState(0)
  return (
    <div className="relative flex transition-opacity hover:opacity-70">
      <div aria-hidden="true" className="mr-5 flex h-16 w-16 shrink-0 items-center justify-center rounded-xl shadow">
        {sources[index] ? <img alt="" loading="lazy" referrerPolicy="no-referrer" src={sources[index]}
          onError={() => setIndex(index + 1)} className="max-h-16 rounded-xl object-contain" /> :
          <span className="font-semibold text-rose-700">{item.name.trim().slice(0, 1)}</span>}
      </div>
      <div className="col-span-3 grow space-y-1">
        <div className="font-semibold"><Link className="parent-relative-full-link"
          href={'/' + [item.state, slugify(item.city), item.slug].join('/')}>{item.name}</Link></div>
        <p className="text-sm leading-snug text-slate-500">{item.tagline}</p>
      </div>
    </div>
  )
}
