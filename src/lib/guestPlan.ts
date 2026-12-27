import type { RecommendationRequest, RecommendationResponse } from '../types'

const KEY = 'jymz.guestPlan.v1'

/** The last program made without an account, kept for this tab only. */
export interface GuestPlan {
  /** Also the idempotency key, so saving twice never creates two programs. */
  id: string
  request: RecommendationRequest
  result: RecommendationResponse
}

export function saveGuestPlan(request: RecommendationRequest, result: RecommendationResponse): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ id: crypto.randomUUID(), request, result }))
  } catch {
    // Without storage the visitor only loses the shortcut to save this program.
  }
}

export function readGuestPlan(): GuestPlan | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as GuestPlan | null
  } catch {
    return null
  }
}

export function clearGuestPlan(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing was stored.
  }
}
