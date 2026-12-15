import { test } from 'node:test'
import assert from 'node:assert/strict'
import { OFFLINE_MESSAGE, TIMEOUT_MESSAGE, UNREACHABLE_MESSAGE, describeFailure, errorMessage } from './errors.js'

const FALLBACK = 'Impossible de charger le frigo pour le moment.'

test('un delai depasse complete le message de l ecran par la raison', () => {
  assert.equal(errorMessage({ code: 'ECONNABORTED', request: {} }, FALLBACK), `${FALLBACK} ${TIMEOUT_MESSAGE}`)
  assert.equal(errorMessage({ code: 'ETIMEDOUT', request: {} }, FALLBACK), `${FALLBACK} ${TIMEOUT_MESSAGE}`)
})

test('sans reponse du serveur : injoignable, ou hors ligne si le navigateur le sait', () => {
  assert.equal(errorMessage({ code: 'ERR_NETWORK', request: {} }, FALLBACK, true), `${FALLBACK} ${UNREACHABLE_MESSAGE}`)
  assert.equal(errorMessage({ code: 'ERR_NETWORK', request: {} }, FALLBACK, false), `${FALLBACK} ${OFFLINE_MESSAGE}`)
})

test('le message du serveur est repris tel quel', () => {
  const error = { response: { status: 503, data: { error: 'TheMealDB est injoignable' } } }
  assert.equal(errorMessage(error, FALLBACK), 'TheMealDB est injoignable')
})

test('une reponse sans message exploitable donne le message de repli', () => {
  assert.equal(errorMessage({ response: { status: 500, data: '<html>' } }, FALLBACK), FALLBACK)
  assert.equal(errorMessage({ response: { status: 502, data: { error: '  ' } } }, FALLBACK), FALLBACK)
  assert.equal(errorMessage(new TypeError('x'), FALLBACK), FALLBACK)
})

test('le journal dit quel appel a echoue, avec ses parametres', () => {
  const line = describeFailure({
    config: { method: 'get', baseURL: 'http://h:8085/api', url: '/recipe-notes', params: { recipe: 'perso:3' } },
    response: { status: 404, data: { error: 'Introuvable' } }
  })
  assert.equal(line, '[API] GET http://h:8085/api/recipe-notes params={"recipe":"perso:3"} → HTTP 404 {"error":"Introuvable"}')
  assert.match(describeFailure({ code: 'ECONNABORTED', config: { method: 'get', url: '/x', timeout: 15000 } }), /délai dépassé \(15000 ms\)/)
})
