import { useRef, useState } from "react"

/**
 * Open state for a popup whose trigger is only visible on hover or focus.
 *
 * Popups move focus back to their trigger when they close. That's needed when
 * using the keyboard, but after a mouse click it would leave the trigger
 * visible, so in that case focus is not moved.
 */
export default function usePopupState() {
  const [isOpen, setIsOpen] = useState(false)
  const openedByKeyboard = useRef(false)

  const onOpenChange = (open: boolean, { event }: { event: Event }) => {
    if (open) {
      // Clicks triggered by the keyboard have a click count of zero
      openedByKeyboard.current = (event as UIEvent).detail === 0
    }
    setIsOpen(open)
  }

  const finalFocus = () => openedByKeyboard.current

  return { isOpen, setIsOpen, onOpenChange, finalFocus }
}
