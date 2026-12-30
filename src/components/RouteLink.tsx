import type { ComponentProps, JSX, MouseEvent } from 'react'
import { navigate, ROUTES, type RouteId } from '../routes.ts'

type RouteLinkProps = { route: RouteId } & Pick<
  ComponentProps<'a'>,
  'aria-current' | 'children' | 'className'
>

/** A link to a page of the app that changes the page without reloading the document. */
export function RouteLink({ route, ...anchorProps }: RouteLinkProps): JSX.Element {
  function handleClick(event: MouseEvent<HTMLAnchorElement>): void {
    // Everything but a plain primary click means a new tab, a new window or a download.
    const isModified = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
    if (event.button !== 0 || isModified) return
    event.preventDefault()
    navigate(route)
  }

  return <a {...anchorProps} href={ROUTES[route].path} onClick={handleClick} />
}
