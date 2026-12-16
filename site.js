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
const form = document.querySelector('#orcamento')
const conteudo = form.querySelector('.conteudo')
const voltar = form.querySelector('#voltar')
const avancar = form.querySelector('[type=submit]')
const paradas = [
  { id: 'retirada', nome: 'Retirada', pergunta: 'Onde vamos buscar?', acao: 'colocar os itens na Saveiro', movimento: 'descer', trajeto: 'Descida' },
  { id: 'entrega', nome: 'Entrega', pergunta: 'Onde vamos entregar?', acao: 'tirar os itens da Saveiro', movimento: 'subir', trajeto: 'Subida' }
]

const ajudas = [
  ['Só transporte', 'Já tenho quem faça isso sem o motorista.'],
  ['Motorista + alguém no local', 'Vou ajudar ou indicar alguém para ajudar.'],
  ['Motorista + ajudante da Dias', 'Preciso que a Dias envie duas pessoas.']
]

// O mesmo conjunto de escolhas é independente em cada endereço.
function criarParada({ id, pergunta, acao, movimento }) {
  const painel = document.createElement('fieldset')
  painel.innerHTML = `
    <legend>${pergunta}</legend>
    <label>Bairro e cidade
      <input name="${id}-local" required pattern=".*\\S.*" maxlength="120" placeholder="Ex. Centro, Patos de Minas">
    </label>
    <fieldset>
      <legend>Tipo de imóvel</legend>
      <div class="tipos">
        ${['Casa', 'Apartamento', 'Outro'].map(tipo => `
          <label><input type="radio" name="${id}-tipo" value="${tipo}" required>${tipo}</label>
        `).join('')}
      </div>
    </fieldset>
    <label hidden>Qual é o andar? <em>Use 0 para térreo.</em>
      <input type="number" name="${id}-andar" min="0" step="1" inputmode="numeric" placeholder="Ex. 3" required disabled>
    </label>
    <fieldset>
      <legend>Quem vai ${acao}?</legend>
      <p>A ajuda e os andares influenciam o preço.</p>
      ${ajudas.map(([titulo, detalhe], i) => `
        <label class="opcao">
          <input type="radio" name="${id}-ajuda" value="${i}" required>
          <span>${titulo}<small>${detalhe}</small></span>
        </label>
      `).join('')}
    </fieldset>
    <label hidden>Como os itens vão ${movimento}?
      <select name="${id}-acesso" required disabled>
        <option value="">Escolha uma opção</option>
        <option>Por minha conta</option>
        <option>Com a Dias, pela escada</option>
        <option>Com a Dias, pelo elevador</option>
        <option>Com a Dias, a confirmar</option>
      </select>
    </label>
    <p hidden>Como você escolheu só transporte, fica por sua conta ${movimento} os itens.</p>
  `
  conteudo.insertBefore(painel, document.querySelector('#pedido'))
  const andar = painel.querySelector('input[type=number]')
  const acesso = painel.querySelector('select')
  const aviso = painel.querySelector(':scope > p')

  function atualizar() {
    const apartamento = form.elements[id + '-tipo'].value === 'Apartamento'
    const ajuda = form.elements[id + '-ajuda'].value
    andar.disabled = andar.parentElement.hidden = !apartamento
    const temAndar = apartamento && andar.valueAsNumber > 0
    aviso.hidden = !(temAndar && ajuda === '0')
    acesso.disabled = acesso.parentElement.hidden = !temAndar || !ajuda || ajuda === '0'
    if (!apartamento) andar.value = ''
    if (acesso.disabled) acesso.value = ''
  }
  painel.addEventListener('input', atualizar)
  painel.addEventListener('change', event => {
    if (event.target.name === id + '-ajuda' && !acesso.disabled) {
      acesso.parentElement.scrollIntoView({ block: 'nearest' })
    }
  })
  return painel
}

const paineis = [...paradas.map(criarParada), document.querySelector('#pedido')]
let etapa = 0

function detalhes({ id, trajeto }) {
  const campo = chave => form.elements[id + '-' + chave].value.trim()
  const andar = campo('andar')
  const ajuda = campo('ajuda')
  const linhas = [campo('local'), campo('tipo')]
  if (andar) linhas[1] += Number(andar) === 0 ? ', térreo' : ', ' + Number(andar) + 'º andar'
  const tarefa = id === 'retirada' ? 'Carga' : 'Descarga'
  linhas.push(tarefa + ': ' + ajudas[ajuda][0])
  if (Number(andar) > 0) {
    linhas.push(trajeto + ': ' + (ajuda === '0' ? 'Por minha conta' : campo('acesso')))
  }
  return linhas
}

function revisar() {
  const resumo = document.querySelector('#resumo')
  resumo.replaceChildren()
  paradas.forEach((parada, i) => {
    const bloco = document.createElement('div')
    const editar = document.createElement('button')
    editar.type = 'button'
    editar.textContent = 'Editar'
    editar.setAttribute('aria-label', 'Editar ' + parada.nome)
    editar.onclick = () => mostrar(i)
    const nome = document.createElement('strong')
    nome.textContent = parada.nome
    const info = document.createElement('p')
    info.textContent = detalhes(parada).join('\n')
    bloco.append(editar, nome, info)
    resumo.append(bloco)
  })
}

function mostrar(indice) {
  etapa = indice
  paineis.forEach((painel, i) => {
    painel.hidden = i !== etapa
    painel.disabled = i !== etapa
  })
  form.querySelectorAll('li').forEach((item, i) => {
    item.setAttribute('aria-current', i === etapa ? 'step' : 'false')
  })
  voltar.hidden = etapa === 0
  avancar.textContent = ['Ir para entrega →', 'Continuar →', 'Abrir no WhatsApp'][etapa]
  if (etapa === 2) revisar()
  conteudo.scrollTop = 0
  const legenda = paineis[etapa].querySelector('legend')
  legenda.tabIndex = -1
  legenda.focus({ preventScroll: true })
}

form.querySelector('.fechar').onclick = () => form.closest('dialog').close()
voltar.onclick = () => mostrar(etapa - 1)
form.onsubmit = event => {
  event.preventDefault()
  if (etapa < 2) return mostrar(etapa + 1)
  const dados = new FormData(form)
  const texto = [
    'Olá! Vim pelo site da Dias e gostaria de um orçamento.',
    'Itens: ' + dados.get('itens').trim() + '\nQuando: ' + dados.get('data').trim(),
    ...paradas.map(parada => '*' + parada.nome + '*\n' + detalhes(parada).join('\n')),
    dados.get('obs').trim() && 'Observações: ' + dados.get('obs').trim()
  ].filter(Boolean).join('\n\n')
  abrirWhatsApp(form.querySelector('.contato a').href + '?text=' + encodeURIComponent(texto), 'orcamento')
}
mostrar(0)

// Link da saudação do WhatsApp Business. Fechar volta ao site sem perder o pedido.
const janelaOrcamento = form.closest('dialog')
if (/^\/orcamento(?:\.html|\/)?$/.test(location.pathname)) {
  janelaOrcamento.showModal()
  janelaOrcamento.addEventListener('close', () => {
    history.replaceState(null, '', '/' + location.search)
    document.title = 'Fretes em Patos de Minas e região | Dias Fretes e Transportes'
  }, { once: true })
}

// O Analytics só é carregado no site publicado, depois da escolha do visitante.
const idAnalytics = 'G-3CXCCW0NN5'
const paginaOficial = new URL(document.querySelector('link[rel=canonical]').href)
const chave = 'dias-estatisticas-v1'
const avisoPrivacidade = document.querySelector('#privacidade')
let medindo = false
function gtag() { window.dataLayer.push(arguments) }

function iniciarMedicao() {
  if (medindo) return
  medindo = true
  window['ga-disable-' + idAnalytics] = false
  window.dataLayer = window.dataLayer || []
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  })
  gtag('js', new Date())
  gtag('config', idAnalytics, {
    page_location: paginaOficial.href,
    cookie_domain: 'none', cookie_path: paginaOficial.pathname,
    cookie_prefix: 'dias', allow_google_signals: false,
    allow_ad_personalization_signals: false
  })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + idAnalytics
  document.head.append(script)
}

function preferencia(escolha) {
  avisoPrivacidade.hidden = true
  try { localStorage.setItem(chave, escolha) } catch { /* Navegação sem armazenamento */ }
  if (escolha === 'sim') return iniciarMedicao()
  if (!medindo) return
  medindo = false
  window['ga-disable-' + idAnalytics] = true
  for (const item of document.cookie.split('; ')) {
    const nome = item.split('=')[0]
    if (nome.startsWith('dias_')) document.cookie = nome + '=; Max-Age=0; Path=' + paginaOficial.pathname
  }
  location.reload()
}

if (location.origin === paginaOficial.origin && location.pathname.startsWith(paginaOficial.pathname)) {
  document.querySelector('footer').hidden = false
  document.querySelector('#preferencias').onclick = () => { avisoPrivacidade.hidden = false }
  document.querySelector('#aceitar').onclick = () => preferencia('sim')
  document.querySelector('#recusar').onclick = () => preferencia('nao')
  let escolha
  try { escolha = localStorage.getItem(chave) } catch { /* Perguntar nesta visita */ }
  if (escolha === 'sim') iniciarMedicao()
  else if (escolha !== 'nao') avisoPrivacidade.hidden = false
}

// O endereço de destino pode conter a mensagem do cliente. Só a origem do clique
// é enviada ao Analytics. O tempo limite preserva o contato se a tag for bloqueada.
function abrirWhatsApp(destino, origem) {
  if (!medindo) return location.assign(destino)
  let navegou = false
  const seguir = () => {
    if (navegou) return
    navegou = true
    location.assign(destino)
  }
  setTimeout(seguir, 500)
  gtag('event', 'whatsapp_click', {
    method: origem, transport_type: 'beacon', event_callback: seguir, event_timeout: 450
  })
}

document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => {
  link.addEventListener('click', event => {
    if (!medindo) return
    const origem = link.closest('form') ? 'telefone_formulario' : 'contato_direto'
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      gtag('event', 'whatsapp_click', { method: origem })
      return
    }
    event.preventDefault()
    abrirWhatsApp(link.href, origem)
  })
})
