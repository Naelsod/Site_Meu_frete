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
// O Pages serve orcamento.html no endereço curto /orcamento.
const orcamento = readFileSync('dist/index.html', 'utf8')
  .replace('<head>', '<head>\n<meta name="robots" content="noindex">')
  .replace(/<title>.*?<\/title>/, '<title>Orçamento de frete | Dias Fretes e Transportes</title>')
  .replace(/<meta property="og:title".*?>/, '<meta property="og:title" content="Peça seu orçamento de frete | Dias Fretes e Transportes">')
  .replace(/<meta property="og:description".*?>/, '<meta property="og:description" content="Informe a retirada, a entrega e os itens. Depois, envie o pedido pelo WhatsApp.">')
  .replace(/<meta property="og:url".*?>/, '<meta property="og:url" content="' + site + 'orcamento">')
writeFileSync('dist/orcamento.html', orcamento)
writeFileSync('dist/_redirects', 'https://diasfretes.com.br/* ' + site + ':splat 301\n/orcamento/ /orcamento 301\n')
