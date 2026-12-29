import { components as appComponents } from "./scenarios/components"
import { extension } from "./scenarios/extension"
import { foundations } from "./scenarios/foundations"
import { navigation } from "./scenarios/navigation"
import { pages } from "./scenarios/pages"
import { primitives } from "./scenarios/primitives"
import { tagsEditor } from "./scenarios/tags-editor"
import type { ComponentEntry } from "./types"

export const components: ComponentEntry[] = [
  ...foundations,
  ...primitives,
  ...tagsEditor,
  ...appComponents,
  ...navigation,
  ...pages,
  ...extension,
]

export function findScenario(componentId: string, scenarioId: string) {
  const component = components.find(({ id }) => id === componentId)
  const scenario = component?.scenarios.find(({ id }) => id === scenarioId)
  return component && scenario ? { component, scenario } : undefined
}
