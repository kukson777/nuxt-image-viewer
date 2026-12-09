// Puts the HTML of the app, rendered in Node, into the built page
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { render } from './dist/server/entry-server.js'

const page = readFileSync('dist/index.html', 'utf8')
writeFileSync('dist/index.html', page.replace('<!--app-html-->', await render()))
rmSync('dist/server', { recursive: true })
console.log('Prerendered dist/index.html')
