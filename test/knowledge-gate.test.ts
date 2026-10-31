// Gate de release 1.2.0-alpha.3: el paquete NO trae base de conocimiento interna (data/knowledge.json).
// 1.2.0-alpha.2 la incluía por error. Estas pruebas fijan el comportamiento nuevo: sin base incluida,
// las tools `traid_*` responden vacío y no lanzan. Ver CHANGELOG 1.2.0-alpha.3.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { searchFeatures, getClient, loadKnowledge } from '../src/knowledge/loader.js'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('el repo no versiona una base de conocimiento: no existe data/knowledge.json', () => {
  assert.equal(fs.existsSync(path.join(raiz, 'data', 'knowledge.json')), false, 'data/knowledge.json no debe estar en el repo')
})

test('"files" de package.json no incluye data', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8')) as { files: string[]; scripts: Record<string, string> }
  assert.equal(pkg.files.some((f) => f === 'data' || f.startsWith('data/')), false)
  assert.equal(/build:knowledge/.test(pkg.scripts.prepublishOnly ?? ''), false, 'prepublishOnly no debe generar la base')
})

test('sin base incluida, loadKnowledge devuelve un snapshot vacío y no lanza', () => {
  const snap = loadKnowledge()
  assert.equal(snap.features.length, 0)
  assert.equal(snap.clients.length, 0)
  assert.equal(snap.source_commit, 'none')
})

test('sin base incluida, traid_feature_lookup no encuentra nada ("repricing")', () => {
  assert.deepEqual(searchFeatures('repricing'), [])
})

test('getClient: slug inexistente devuelve undefined (no lanza)', () => {
  assert.equal(getClient('slug-que-no-existe-xyz'), undefined)
})
