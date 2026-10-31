// Corta la publicación si el paquete lleva una base de conocimiento (data/ o knowledge.json).
// Motivo: 1.2.0-alpha.2 salió con data/knowledge.json generado desde un repo interno. Ver CHANGELOG 1.2.0-alpha.3.
// Uso: node scripts/verificar-paquete.mjs   (lo corre `npm run prepublishOnly`)
import { execFileSync } from 'node:child_process'

const salida = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
  encoding: 'utf8',
  shell: process.platform === 'win32',
})
const info = JSON.parse(salida)

// npm devuelve un arreglo de paquetes o un objeto con una entrada por nombre, según la versión.
function listaDeArchivos(x) {
  if (Array.isArray(x)) return x.flatMap(listaDeArchivos)
  if (x && Array.isArray(x.files)) return x.files
  if (x && typeof x === 'object') return Object.values(x).flatMap(listaDeArchivos)
  return []
}
const archivos = listaDeArchivos(info).map((f) => String(f.path).replace(/\\/g, '/'))

if (archivos.length === 0) {
  console.error('NO VERIFICADO: no pude leer la lista de archivos de `npm pack`. Se corta la publicación.')
  process.exit(1)
}

const prohibidos = archivos.filter((p) => /^data\//.test(p) || /knowledge\.json$/i.test(p))
if (prohibidos.length > 0) {
  console.error('PAQUETE NO APTO: lleva archivos de conocimiento:')
  for (const p of prohibidos) console.error('  - ' + p)
  console.error('Sacá "data" de "files" en package.json y no generes la base antes de publicar.')
  process.exit(1)
}
console.log(`paquete apto: ${archivos.length} archivos, ninguno de conocimiento (data/ o knowledge.json)`)
