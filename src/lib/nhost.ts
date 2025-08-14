import { NhostClient } from '@nhost/react'

const subdomain = import.meta.env.VITE_NHOST_SUBDOMAIN as string | undefined
const region = import.meta.env.VITE_NHOST_REGION as string | undefined

if (!subdomain || !region) {
  console.warn('[Nhost] Missing VITE_NHOST_SUBDOMAIN or VITE_NHOST_REGION. See .env.local')
}

const nhost = new NhostClient({
  subdomain: subdomain ?? 'missing-subdomain',
  region: region ?? 'missing-region',
})

export { nhost } 