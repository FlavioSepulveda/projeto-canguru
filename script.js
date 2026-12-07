// ==================== CONFIGURAÇÃO DE ENVIO AUTOMÁTICO ====================
const EMAIL_DESTINO = "flaviosepulvedacontato@gmail.com";

// ==================== PERFIL GOOGLE (SIMULADO) ====================
let usuarioAtual = JSON.parse(localStorage.getItem("rededobem_user")) || null;

function atualizarInterfaceUsuario() {
  const authArea = document.getElementById("authArea");
  if (usuarioAtual) {
    const inicial = usuarioAtual.nome.charAt(0).toUpperCase();
    authArea.innerHTML = `
      <div class="user-chip">
        <div class="user-avatar-circle">${inicial}</div>
        <span>${usuarioAtual.nome.split(" ")[0]}</span>
        <button class="btn-logout" onclick="sairGoogle()" title="Sair da conta">✕</button>
      </div>
    `;
  } else {
    authArea.innerHTML = `
      <button class="btn-google" onclick="abrirModalGoogle()">
        <svg width="16" height="16" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
        </svg>
        <span>Entrar com Google</span>
      </button>
    `;
  }
  atualizarLabelAutor();
}

function abrirModalGoogle() {
  document.getElementById("modalGoogle").classList.add("aberto");
}

function fecharModalGoogle() {
  document.getElementById("modalGoogle").classList.remove("aberto");
  document.getElementById("erroGoogle").classList.remove("visivel");
}

function confirmarLoginGoogle() {
  const nome = document.getElementById("googleNome").value.trim();
  const email = document.getElementById("googleEmail").value.trim();
  const erro = document.getElementById("erroGoogle");

  if (nome.length < 2 || !email.includes("@")) {
    erro.classList.add("visivel");
    return;
  }

  usuarioAtual = { nome, email };
  localStorage.setItem("rededobem_user", JSON.stringify(usuarioAtual));
  fecharModalGoogle();
  atualizarInterfaceUsuario();
}

function sairGoogle() {
  usuarioAtual = null;
  localStorage.removeItem("rededobem_user");
  atualizarInterfaceUsuario();
}

function atualizarLabelAutor() {
  const label = document.getElementById("composerAutorLabel");
  const checkAnon = document.getElementById("postarAnonimo");
  if (!label) return;

  if (usuarioAtual && !checkAnon.checked) {
    label.textContent = `Publicando como: ${usuarioAtual.nome} (Google)`;
  } else {
    label.textContent = "Publicando como: Apelido Anônimo";
  }
}

// ==================== PROTOCOLOS (LOCALSTORAGE) ====================
const protocolosIniciais = {
  "GIRASSOL-4821": {
    tipo: "Verbal (apelidos, xingamentos)",
    local: "Pátio / recreio",
    status: "Em acompanhamento pela equipe pedagógica",
    etapa: 2
  }
};

function obterProtocolos() {
  const salvos = localStorage.getItem("rededobem_protocolos");
  if (!salvos) {
    localStorage.setItem("rededobem_protocolos", JSON.stringify(protocolosIniciais));
    return protocolosIniciais;
  }
  return JSON.parse(salvos);
}

function salvarProtocoloLocal(codigo, dados) {
  const protos = obterProtocolos();
  protos[codigo] = dados;
  localStorage.setItem("rededobem_protocolos", JSON.stringify(protos));
  atualizarListaHistorico();
}

// ==================== MURAL DE APOIO & CURTIDAS ====================
const mensagensIniciais = [
  {
    id: 101,
    autor: "girassol.gentil",
    verificado: false,
    tagColor: "tag-sun",
    texto: "Você é muito mais forte do que imagina. Nunca deixe que palavras ruins definam quem você é! 🌻💛",
    curtidas: 14,
    curtido: false,
    tempo: "Há 2 horas"
  },
  {
    id: 102,
    autor: "Prof. Carlos (Coordenação)",
    verificado: true,
    tagColor: "tag-mint",
    texto: "A porta da coordenação está sempre aberta para ouvir você com respeito e sigilo. Conte conosco! 💚",
    curtidas: 21,
    curtido: false,
    tempo: "Há 4 horas"
  },
  {
    id: 103,
    autor: "estrela.calma",
    verificado: false,
    tagColor: "tag-lavender",
    texto: "Se hoje foi um dia difícil na escola, respire fundo. Você não está sozinho(a). ✨",
    curtidas: 9,
    curtido: false,
    tempo: "Há 5 horas"
  }
];

let mensagensMural = JSON.parse(localStorage.getItem("rededobem_mural")) || mensagensIniciais;
let filtroAtualMural = 'todas';

function salvarMuralLocal() {
  localStorage.setItem("rededobem_mural", JSON.stringify(mensagensMural));
}

function renderizarMural(lista = mensagensMural, indice = 0, htmlAcumulado = '') {
  let listaProcessada = [...lista];
  if (indice === 0 && filtroAtualMural === 'populares') {
    listaProcessada.sort((a, b) => b.curtidas - a.curtidas);
  }

  if (indice >= listaProcessada.length) {
    const container = document.getElementById("listaMural");
    if (container) {
      container.innerHTML = htmlAcumulado || '<p style="text-align:center;color:var(--text-muted);padding:1rem;">Nenhuma mensagem encontrada.</p>';
    }
    return;
  }

  const msg = listaProcessada[indice];
  const badgeVerificado = msg.verificado ? `<span class="verified-google">✓ Google</span>` : "";

  const itemHtml = `
    <article class="mural-post">
      <div class="mural-post-header">
        <div class="author-info">
          <span class="tag ${msg.tagColor}">${msg.autor}</span>
          ${badgeVerificado}
        </div>
        <span>${msg.tempo}</span>
      </div>
      <div class="mural-post-body">
        <p>“${msg.texto}”</p>
      </div>
      <div class="mural-post-footer">
        <button class="btn-like ${msg.curtido ? 'liked' : ''}" onclick="curtirMural(${msg.id})">
          ${msg.curtido ? '❤️' : '🤍'} <span>${msg.curtidas}</span> curtidas
        </button>
      </div>
    </article>
  `;

  renderizarMural(listaProcessada, indice + 1, htmlAcumulado + itemHtml);
}

function curtirMural(id) {
  const msg = mensagensMural.find(m => m.id === id);
  if (!msg) return;

  if (msg.curtido) {
    msg.curtidas -= 1;
    msg.curtido = false;
  } else {
    msg.curtidas += 1;
    msg.curtido = true;
  }

  salvarMuralLocal();
  renderizarMural();
}

function filtrarMural(tipo, btnEl) {
  filtroAtualMural = tipo;
  document.querySelectorAll('.mural-filters .filter-btn').forEach(btn => btn.classList.remove('ativo'));
  btnEl.classList.add('ativo');
  renderizarMural();
}

function adicionarMensagem() {
  const input = document.getElementById("novaMsg");
  const erro = document.getElementById("erroMsg");
  const selectCategoria = document.getElementById("categoriaMsg");
  const checkAnon = document.getElementById("postarAnonimo");
  const texto = input.value.trim();

  if (texto.length < 3 || texto.length > 250) {
    erro.classList.add("visivel");
    return;
  }
  erro.classList.remove("visivel");

  const apelidos = ["nuvem.serena", "sol.amigo", "folha.verde", "brisa.gentil", "luz.do.dia", "horizonte.azul"];
  const usarPerfilGoogle = usuarioAtual && !checkAnon.checked;

  mensagensMural.unshift({
    id: Date.now(),
    autor: usarPerfilGoogle ? usuarioAtual.nome : apelidos[Math.floor(Math.random() * apelidos.length)],
    verificado: usarPerfilGoogle,
    tagColor: selectCategoria.value,
    texto: texto,
    curtidas: 1,
    curtido: true,
    tempo: "Agora mesmo"
  });

  salvarMuralLocal();
  input.value = "";
  atualizarContadorMsg();
  renderizarMural();
}

// ==================== NAVEGAÇÃO E CONTADORES ====================
function irPara(secaoId) {
  document.querySelectorAll("main section").forEach(sec => sec.classList.remove("ativa"));
  const alvo = document.getElementById(secaoId);
  if (alvo) alvo.classList.add("ativa");

  document.querySelectorAll("#nav .pill-btn").forEach(btn => {
    btn.classList.toggle("ativo", btn.dataset.secao === secaoId);
  });

  if (secaoId === 'consultar') atualizarListaHistorico();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("#nav .pill-btn").forEach(btn => {
  btn.addEventListener("click", () => irPara(btn.dataset.secao));
});

function atualizarContadorMsg() {
  const input = document.getElementById("novaMsg");
  const countSpan = document.getElementById("charCount");
  const len = input.value.length;
  countSpan.textContent = `${len} / 250 caracteres`;
  countSpan.style.color = len > 250 ? "#dc2626" : "var(--text-muted)";
}

function atualizarContadorDenuncia() {
  const input = document.getElementById("descricao");
  const countSpan = document.getElementById("denunciaCharCount");
  const len = input.value.length;
  if (len < 10) {
    countSpan.textContent = `${len} / 10 min. caracteres`;
    countSpan.style.color = "#dc2626";
  } else {
    countSpan.textContent = `${len} caracteres (válido)`;
    countSpan.style.color = "#16a34a";
  }
}

// ==================== DENÚNCIA AUTOMÁTICA & CONSULTA ====================
document.getElementById("formDenuncia").addEventListener("submit", async function (e) {
  e.preventDefault();

  const tipo = document.getElementById("tipo").value;
  const local = document.getElementById("local").value;
  const descricao = document.getElementById("descricao").value.trim();
  const acompanhar = document.getElementById("acompanhar").checked;
  const btnSubmit = this.querySelector('button[type="submit"]');
  const resultadoDiv = document.getElementById("resultadoDenuncia");

  let valido = true;
  document.getElementById("erroTipo").classList.toggle("visivel", !tipo);
  if (!tipo) valido = false;

  document.getElementById("erroLocal").classList.toggle("visivel", !local);
  if (!local) valido = false;

  document.getElementById("erroDescricao").classList.toggle("visivel", descricao.length < 10);
  if (descricao.length < 10) valido = false;

  if (!valido) return;

  const textoOriginalBtn = btnSubmit.textContent;
  btnSubmit.disabled = true;
  btnSubmit.textContent = "Enviando denúncia...";

  const codigo = "GIRASSOL-" + Math.floor(1000 + Math.random() * 9000);
  const dataHora = new Date().toLocaleString("pt-BR");

  try {
    const resposta = await fetch(`https://formsubmit.co/ajax/${EMAIL_DESTINO}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: `[Projeto Canguru] Nova Denúncia Anônima - ${codigo}`,
        _template: "table",
        _captcha: "false",
        Protocolo: codigo,
        Data_e_Hora: dataHora,
        Tipo_de_Bullying: tipo,
        Local_da_Ocorrencia: local,
        Relato: descricao
      })
    });

    if (!resposta.ok) {
      throw new Error("Erro na resposta do serviço de e-mail.");
    }

    if (acompanhar) {
      salvarProtocoloLocal(codigo, {
        tipo,
        local,
        status: "Enviada à equipe pedagógica — aguardando análise",
        etapa: 1
      });
    }

    resultadoDiv.innerHTML = `
      <div class="resultado-box">
        <strong>✅ Denúncia enviada automaticamente com anonimato garantido!</strong><br>
        ${acompanhar ? `Seu código salvo é: <strong>${codigo}</strong>` : "Denúncia enviada sem salvamento local."}
      </div>
    `;

    this.reset();
    document.getElementById("denunciaCharCount").textContent = "Mínimo de 10 caracteres";
    document.getElementById("denunciaCharCount").style.color = "var(--text-muted)";

  } catch (erro) {
    console.error("Erro ao enviar denúncia:", erro);
    resultadoDiv.innerHTML = `
      <div class="resultado-box" style="background:#fee2e2;border-color:#f87171;color:#991b1b;">
        <strong>⚠️ Não foi possível enviar a denúncia automaticamente.</strong><br>
        Verifique sua conexão com a internet e tente novamente.
      </div>
    `;
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = textoOriginalBtn;
  }
});

function consultarProtocolo(codigoParam = null) {
  const inputCodigo = document.getElementById("codigo");
  const codigo = (codigoParam || inputCodigo.value).trim().toUpperCase();
  const res = document.getElementById("resultadoConsulta");

  if (!codigo) {
    res.innerHTML = `<div class="resultado-box" style="background:#fee2e2;border-color:#f87171;color:#991b1b;">Digite um código válido.</div>`;
    return;
  }

  if (codigoParam) inputCodigo.value = codigoParam;

  const dados = obterProtocolos()[codigo];
  if (dados) {
    res.innerHTML = `
      <div class="resultado-box">
        <strong>Status do Protocolo ${codigo}</strong><br>
        <strong>Tipo:</strong> ${dados.tipo}<br>
        <strong>Local:</strong> ${dados.local}<br>
        <strong>Situação:</strong> ${dados.status}<br><br>
        <div style="font-size:0.82rem;">
          📋 <strong>Andamento:</strong> [✓] Recebida ➔ [${dados.etapa >= 2 ? '✓' : '...'}] Análise Pedagógica ➔ [ ] Providência Final
        </div>
      </div>
    `;
  } else {
    res.innerHTML = `<div class="resultado-box" style="background:#fef3c7;border-color:#fde68a;color:#92400e;">Protocolo <strong>${codigo}</strong> não encontrado.</div>`;
  }
}

function atualizarListaHistorico() {
  const container = document.getElementById("historicoProtocolosContainer");
  const listaDiv = document.getElementById("listaHistoricoProtocolos");
  const chaves = Object.keys(obterProtocolos());

  if (chaves.length === 0) {
    container.style.display = "none";
    return;
  }

  container.style.display = "block";
  listaDiv.innerHTML = chaves.map(key => `
    <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg-color);padding:0.6rem 0.8rem;border-radius:8px;border:1px solid var(--border);">
      <span style="font-size:0.85rem;font-weight:600;">${key}</span>
      <button class="btn btn-secondary" style="padding:0.3rem 0.6rem;font-size:0.75rem;" onclick="consultarProtocolo('${key}')">Ver Status</button>
    </div>
  `).join("");
}

// ==================== TEMA ESCURO ====================
function alternarTema() {
  const html = document.documentElement;
  const btn = document.getElementById("themeToggleBtn");
  const isDark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", isDark ? "light" : "dark");
  btn.textContent = isDark ? "🌙" : "☀️";
}

// Inicialização
atualizarInterfaceUsuario();
renderizarMural();
atualizarListaHistorico();