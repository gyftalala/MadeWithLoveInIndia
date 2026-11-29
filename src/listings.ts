import data from '@/generated/data.json'
import { slugify } from '@/data'

export const listingRoutes = data.map(({ city, state, slug }) => ({ state, city: slugify(city), slug }))
export const cityRoutes = Array.from(new Map(listingRoutes.map(({ state, city }) => [
  state + '/' + city, { state, city },
])).values())

export function findListing(route: { state: string; city: string; slug: string }) {
  return data.find(row => row.slug === route.slug && row.state === route.state && slugify(row.city) === route.city)
}
