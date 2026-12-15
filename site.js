const fotos = [
  ['cadeiras', 'Saveiro branca com cadeiras de madeira na caçamba'],
  ['moveis', 'Transporte de móveis desmontados'],
  ['madeira', 'Madeira amarrada na caçamba da Saveiro'],
  ['caixas', 'Saveiro carregada com caixas em área rural']
]
let atual = 0
function foto(direcao) {
  atual = (atual + direcao + fotos.length) % fotos.length
  const img = document.querySelector('figure img')
  img.src = 'fotos/' + fotos[atual][0] + '.webp'
  img.alt = fotos[atual][1]
  document.querySelector('figcaption strong').textContent = '0' + (atual + 1) + ' / 04'
}
const form = document.querySelector('form')
form.onsubmit = event => {
  event.preventDefault()
  const [de, para, carga, data] = [...form.querySelectorAll('input')].map(input => input.value.trim())
  const texto = 'Olá! Vim pelo site da Dias. Quanto fica o frete de ' + carga + ' de ' + de + ' para ' + para + ' em ' + data + '?'
  form.querySelector('output').textContent = texto + '\n\nMensagem preparada. Para enviar, use o contato no Google Maps.'
}
const acoes = document.querySelector('#acoes')
const copiar = document.querySelector('#copiar')
form.addEventListener('submit', () => { acoes.hidden = false })
form.oninput = () => {
  form.querySelector('output').textContent = ''
  acoes.hidden = true
  copiar.textContent = 'Copiar mensagem'
}
copiar.onclick = async () => {
  try {
    await navigator.clipboard.writeText(form.querySelector('output').textContent.split('\n')[0])
    copiar.textContent = 'Copiado!'
  } catch {
    copiar.textContent = 'Selecione e copie o texto acima'
  }
}
