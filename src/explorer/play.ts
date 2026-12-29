const TIMEOUT_MS = 3000

const CONTROLS =
  "button, a, input, textarea, label, [role=option], [role=menuitem], [role=menuitemradio]"

function getLabels(element: Element) {
  return [
    element.getAttribute("aria-label"),
    element.getAttribute("title"),
    element.getAttribute("placeholder"),
    element.textContent,
    ...Array.from(
      (element as Partial<HTMLInputElement>).labels ?? [],
      (label) => label.textContent
    ),
  ]
}

export type PlayHelpers = ReturnType<typeof createPlayHelpers>

/**
 * Helpers for `play`. They find controls by a part of their label, title,
 * placeholder or text, and wait for the control to show up.
 */
export function createPlayHelpers(signal: AbortSignal) {
  const wait = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      setTimeout(() => (signal.aborted ? reject(signal.reason) : resolve()), ms)
    })

  const find = async (label: string, selector = CONTROLS) => {
    const deadline = Date.now() + TIMEOUT_MS
    while (Date.now() < deadline) {
      // Popups are added to the end of the page, so prefer the last match
      const match = Array.from(document.querySelectorAll<HTMLElement>(selector))
        .reverse()
        .find((element) =>
          getLabels(element).some((text) =>
            text?.toLowerCase().includes(label.toLowerCase())
          )
        )
      if (match) {
        return match
      }
      await wait(30)
    }
    throw new Error(`Couldn't find “${label}” in the preview`)
  }

  const click = async (label: string) => {
    const element = await find(label)
    const options = { bubbles: true, cancelable: true, composed: true }
    element.dispatchEvent(new PointerEvent("pointerdown", options))
    element.dispatchEvent(new MouseEvent("mousedown", options))
    element.dispatchEvent(new PointerEvent("pointerup", options))
    element.dispatchEvent(new MouseEvent("mouseup", options))
    element.click()
    await wait(50)
  }

  const type = async (label: string, text: string) => {
    const input = (await find(label, "input, textarea")) as HTMLInputElement
    input.focus()
    // React ignores changes that are made through its own property
    const prototype = Object.getPrototypeOf(input)
    Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(input, text)
    input.dispatchEvent(new InputEvent("input", { bubbles: true, data: text }))
    await wait(50)
  }

  return { click, type, wait }
}

/** Resolves when popups have finished moving into place. */
export async function waitForAnimations() {
  const animations = document
    .getAnimations()
    // Loading indicators never finish
    .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
    .map((animation) => animation.finished)
  await Promise.race([
    Promise.allSettled(animations),
    new Promise((resolve) => setTimeout(resolve, TIMEOUT_MS)),
  ])
}
