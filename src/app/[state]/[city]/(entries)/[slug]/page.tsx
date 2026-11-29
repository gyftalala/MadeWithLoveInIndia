import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { findListing, listingRoutes } from '@/listings'
import { CollectionPage } from '../component'

type Props = { params: Promise<{ state: string; city: string; slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => listingRoutes

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = await params
  const listing = findListing(route)
  if (!listing) notFound()
  const url = 'https://madewithloveinindia.org/' + [route.state, route.city, route.slug].join('/')
  return {
    title: listing.name,
    description: listing.name + ' (' + listing.tagline + ') is part of Made with Love in India.',
    alternates: { canonical: url },
    openGraph: { images: 'https://v1.screenshot.11ty.dev/' + encodeURIComponent(url) + '/opengraph' },
  }
}

export default async function Page({ params }: Props) {
  const listing = findListing(await params)
  if (!listing) notFound()
  return <CollectionPage data={listing} />
}
