'use client'

import { useMemo } from 'react'
import { useAuth } from '@clerk/nextjs'

export interface VisitorStat {
  id: string
  websiteId: string
  count: number
  date: string
  period: string
}

/** Times are in milliseconds, and dates are ISO strings. */
export interface Website {
  id: string
  name: string
  domain: string
  icon: string | null
  startDelay: number
  messageInterval: number
  hideAfter: number
  userId: string
  createdAt: string
  updatedAt: string
}

export type WebsiteWithVisits = Website & { visitorStats: VisitorStat[] }

export interface Popup {
  id: string
  title: string
  description: string | null
  imageUrl: string | null
  timeAgo: number
  websiteId: string
  userId: string
  createdAt: string
}

export type Timing = Pick<Website, 'startDelay' | 'messageInterval' | 'hideAfter'>

export interface PopupInput {
  title: string
  description?: string
  imageUrl?: string
  timeAgo: number
}

export type Result<T = unknown> = { success: true; data: T } | { success: false; status: number; error: string }

type Send = <T>(method: string, path: string, body?: unknown) => Promise<Result<T>>

/** The Go service in /server answers these. next.config.mjs forwards /api to it. */
function createApi(send: Send) {
  const load = async <T>(path: string) => {
    const result = await send<T>('GET', path)
    if (!result.success) throw new Error(result.error)
    return result.data
  }

  return {
    /** Resolves to false when nobody is signed in. */
    createUser: async () => {
      const result = await send('PUT', '/api/me')
      if (result.success) return true
      if (result.status === 401) return false
      throw new Error(result.error)
    },
    getWebsites: () => load<Website[]>('/api/me/websites'),
    /** Resolves to null when the website does not exist or belongs to someone else. */
    getWebsite: async (id: string) => {
      const result = await send<WebsiteWithVisits>('GET', `/api/me/websites/${encodeURIComponent(id)}`)
      if (result.success) return result.data
      if (result.status === 404) return null
      throw new Error(result.error)
    },
    createWebsite: (input: Pick<Website, 'name' | 'domain'> & Timing) => send<Website>('POST', '/api/me/websites', input),
    updateTiming: (id: string, timing: Partial<Timing>) => send<Website>('PATCH', `/api/websites/${encodeURIComponent(id)}/settings`, timing),
    getPopups: (websiteId: string) => load<Popup[]>(`/api/me/websites/${encodeURIComponent(websiteId)}/popups`),
    createPopup: (websiteId: string, input: PopupInput) => send<Popup>('POST', `/api/me/websites/${encodeURIComponent(websiteId)}/popups`, input),
    /** Fields left out stay as they are. An empty string clears a description or picture. */
    updatePopup: (id: string, input: Partial<PopupInput>) => send<Popup>('PATCH', `/api/me/popups/${encodeURIComponent(id)}`, input),
    deletePopup: (id: string) => send('DELETE', `/api/me/popups/${encodeURIComponent(id)}`),
  }
}

export function useApi() {
  const { getToken } = useAuth()

  return useMemo(
    () =>
      createApi(async <T,>(method: string, path: string, body?: unknown): Promise<Result<T>> => {
        const token = await getToken()
        const response = await fetch(path, {
          method,
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
            ...(body !== undefined && { 'Content-Type': 'application/json' }),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        })
        // A proxy in between can answer with something that is not JSON.
        const reply = await response.json().catch(() => null)
        if (response.ok && reply?.success) return { success: true, data: (reply.data ?? reply.website) as T }
        return { success: false, status: response.status, error: reply?.error ?? 'Something went wrong. Try again.' }
      }),
    [getToken]
  )
}
