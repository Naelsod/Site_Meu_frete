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
  const texto = 'Olá! Vim pelo site da Dias. Quanto fica o frete de ' + carga + ' de ' + de + ' para ' + para + '? Data desejada: ' + data
  const contato = form.querySelector('.contato a')
  window.location.assign(contato.href + '?text=' + encodeURIComponent(texto))
}
