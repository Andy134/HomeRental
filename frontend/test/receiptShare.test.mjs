import test from 'node:test'
import assert from 'node:assert/strict'
import { buildReceiptShareUrl, buildReceiptShareText } from '../src/utils/receiptShare.mjs'

test('buildReceiptShareUrl includes origin and receipt id', () => {
  const url = buildReceiptShareUrl('https://homerental.app', 'abc123')
  assert.equal(url, 'https://homerental.app/receipt/abc123')
})

test('buildReceiptShareText contains room and month info', () => {
  const text = buildReceiptShareText('P101', 'Nguyễn Văn A', '07/2026')
  assert.match(text, /P101/)
  assert.match(text, /Nguyễn Văn A/)
  assert.match(text, /07\/2026/)
})
