import browser from "webextension-polyfill"
import PopupContents from "./popup-contents"

const SAVORY_APP_URL = import.meta.env.VITE_APP_BASE_URL

function openSavory() {
  browser.tabs.create({ url: SAVORY_APP_URL })
}

async function getCurrentTab() {
  const [tab] = await browser.tabs.query({
    active: true,
    lastFocusedWindow: true,
  })
  return tab
}

export default function Popup() {
  return (
    <PopupContents getCurrentTab={getCurrentTab} openSavory={openSavory} />
  )
}
