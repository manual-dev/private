import type { DocumentComponent, ViewComponent } from './types.ts'

export interface ViewAssets {
  browserScript?: string
  stylesheet?: string
}

export interface BuildManifest {
  clientScript?: string
  views: Record<string, ViewAssets>
  assets: Record<string, string>
}

const viewAssets = new WeakMap<
  ViewComponent | DocumentComponent,
  ViewAssets
>()
let clientScript: string | undefined

export function registerViewAssets(
  view: ViewComponent | DocumentComponent,
  assets: ViewAssets
): void {
  viewAssets.set(view, assets)
}

export function getViewAssets(
  view: ViewComponent | DocumentComponent
): ViewAssets | undefined {
  return viewAssets.get(view)
}

export function setClientScript(href: string | undefined): void {
  clientScript = href
}

export function getClientScript(): string | undefined {
  return clientScript
}
