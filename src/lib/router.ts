/**
 * A five-route application does not need a routing library. This keeps the
 * bundle small and the behaviour obvious: real URLs, real back button, no
 * nested route state to lose.
 */
import { useCallback, useEffect, useState } from 'react'

export const ROUTES = ['/', '/workout', '/results', '/history', '/settings'] as const

export type Route = (typeof ROUTES)[number]

function toRoute(pathname: string): Route {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return (ROUTES as readonly string[]).includes(normalized) ? (normalized as Route) : '/'
}

export function useRouter() {
  const [route, setRoute] = useState<Route>(() =>
    typeof window === 'undefined' ? '/' : toRoute(window.location.pathname),
  )

  useEffect(() => {
    const onPopState = () => setRoute(toRoute(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((to: Route, options?: { replace?: boolean }) => {
    if (window.location.pathname !== to) {
      if (options?.replace) window.history.replaceState(null, '', to)
      else window.history.pushState(null, '', to)
    }
    setRoute(to)
  }, [])

  return { route, navigate }
}

export type Navigate = ReturnType<typeof useRouter>['navigate']
