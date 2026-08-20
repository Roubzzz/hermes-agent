import assert from 'node:assert/strict'

import { test } from 'vitest'

import { closeActionForResponse, shouldPromptForWindowClose, shouldSuppressWindowClose } from './window-close-policy'

test('Windows and Linux prompt on a user window close', () => {
  assert.equal(shouldPromptForWindowClose({ platform: 'win32' }), true)
  assert.equal(shouldPromptForWindowClose({ platform: 'linux' }), true)
})

test('macOS and real application quits bypass the close prompt', () => {
  assert.equal(shouldPromptForWindowClose({ platform: 'darwin' }), false)
  assert.equal(shouldPromptForWindowClose({ platform: 'win32', quitInProgress: true }), false)
  assert.equal(shouldPromptForWindowClose({ handoffInProgress: true, platform: 'linux' }), false)
})

test('only one close dialog can be open at a time', () => {
  assert.equal(shouldPromptForWindowClose({ platform: 'win32', promptOpen: true }), false)
  // ...but the close still has to be blocked, or the second click destroys the
  // window while the first dialog is still on screen.
  assert.equal(shouldSuppressWindowClose({ platform: 'win32', promptOpen: true }), true)
  assert.equal(shouldSuppressWindowClose({ platform: 'win32' }), false)
})

test('a quit or hand-off is never suppressed, even with a dialog open', () => {
  assert.equal(shouldSuppressWindowClose({ platform: 'win32', promptOpen: true, quitInProgress: true }), false)
  assert.equal(shouldSuppressWindowClose({ handoffInProgress: true, platform: 'win32', promptOpen: true }), false)
  assert.equal(shouldSuppressWindowClose({ platform: 'darwin', promptOpen: true }), false)
})

test('close dialog responses map to minimize, quit, and cancel', () => {
  assert.equal(closeActionForResponse(0), 'minimize')
  assert.equal(closeActionForResponse(1), 'quit')
  assert.equal(closeActionForResponse(2), 'cancel')
  assert.equal(closeActionForResponse(-1), 'cancel')
})
