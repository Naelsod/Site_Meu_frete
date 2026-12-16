import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// Gera somente os arquivos públicos do domínio próprio, sem alterar o GitHub Pages.
const anterior = 'https://naelsod.github.io/Site_Meu_frete/'
const site = 'https://www.diasfretes.com.br/'
mkdirSync('dist/fotos', { recursive: true })
for (const arquivo of ['index.html', 'sitemap.xml']) {
  const texto = readFileSync(arquivo, 'utf8').replaceAll(anterior, site)
  if (!texto.includes(site)) throw new Error('Confira o domínio em ' + arquivo)
  writeFileSync('dist/' + arquivo, texto)
}
for (const arquivo of ['site.js', 'estilo.css', 'fotos/madeira.webp', 'fotos/caixas.webp',
  'fotos/cadeiras.webp', 'fotos/moveis.webp']) {
  copyFileSync(arquivo, 'dist/' + arquivo)
}
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site + 'sitemap.xml\n')
writeFileSync('dist/_redirects', 'https://diasfretes.com.br/* ' + site + ':splat 301\n')
