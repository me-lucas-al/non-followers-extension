import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computeJazoest, extractPageTokens } from '../src/instagram/http/instagram-page-tokens.js'

test('extracts fb_dtsg and rollout_hash across inline scripts', () => {
  const inlineScripts = [
    'console.log("unrelated")',
    '{"define":[["DTSGInitialData",[],{"token":"NAcToken:12:1700"}]]}',
    '{"rollout_hash":"1030512345"}',
  ]

  assert.deepEqual(extractPageTokens(inlineScripts), {
    fbDtsg: 'NAcToken:12:1700',
    ajaxRolloutHash: '1030512345',
  })
})

test('decodes json escaped characters inside extracted tokens', () => {
  const inlineScripts = ['["DTSGInitialData",[],{"token":"abc\\u003d123"}]']

  assert.equal(extractPageTokens(inlineScripts).fbDtsg, 'abc=123')
})

test('returns nulls when page tokens are absent', () => {
  assert.deepEqual(extractPageTokens(['', '{}']), { fbDtsg: null, ajaxRolloutHash: null })
})

test('computes jazoest as prefix 2 plus utf-16 code unit sum', () => {
  assert.equal(computeJazoest('AB'), '2131')
  assert.equal(computeJazoest(''), null)
  assert.equal(computeJazoest(null), null)
})
