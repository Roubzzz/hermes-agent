/**
 * window-close-policy.ts
 *
 * Pure decision helpers for the main window's close button.
 *
 * Closing the window on Windows/Linux tears the process down, and with it the
 * SSH tunnel and the pooled remote backend — so the next launch pays a full
 * cold bootstrap. Offer to minimize instead, but ONLY for a user-initiated
 * window close: an updater hand-off, an explicit app.quit(), or a macOS window
 * close (where closing a window is not quitting) must pass straight through, or
 * the dialog re-arms itself and the app can never exit.
 *
 * No `import 'electron'` so main.ts owns every side effect and this stays
 * unit-testable.
 */

export type WindowCloseAction = 'cancel' | 'minimize' | 'quit'

export interface WindowClosePromptInput {
  /** An updater hand-off is closing the window on our behalf. */
  handoffInProgress?: boolean
  platform: NodeJS.Platform
  /** A dialog is already on screen — a second close must not stack one. */
  promptOpen?: boolean
  /** app.quit()/before-quit is already running. */
  quitInProgress?: boolean
}

export function shouldPromptForWindowClose({
  handoffInProgress = false,
  platform,
  promptOpen = false,
  quitInProgress = false
}: WindowClosePromptInput): boolean {
  return platform !== 'darwin' && !handoffInProgress && !quitInProgress && !promptOpen
}

/**
 * True when the close must be blocked even though no new dialog is opened —
 * i.e. a dialog is already up for this window. Without this a second click on
 * the close button would fall through to the default handler and destroy the
 * window while the user is still reading the first dialog.
 */
export function shouldSuppressWindowClose({
  handoffInProgress = false,
  platform,
  promptOpen = false,
  quitInProgress = false
}: WindowClosePromptInput): boolean {
  return platform !== 'darwin' && !handoffInProgress && !quitInProgress && promptOpen
}

export function closeActionForResponse(response: number): WindowCloseAction {
  if (response === 0) {
    return 'minimize'
  }

  if (response === 1) {
    return 'quit'
  }

  return 'cancel'
}
