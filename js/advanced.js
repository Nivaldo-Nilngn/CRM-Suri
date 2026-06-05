/*
  Ouro Portal — Advanced Features Module
  Implements: Toasts, Queue Badge, Wait Timers, Quick Replies,
  Confirm Dialog, LocalStorage, CSV Export, Debounce Search,
  Agent Status Dropdown, Ctrl+K Spotlight, Help Center.
*/

/* ============================================================
   1. TOAST NOTIFICATION SYSTEM
   ============================================================ */

function showToast(title, msg = '', type = 'info', duration = 3500) {
  const icons = {
    success: 'fa-check-circle',
    error: 'fa-times-circle',
    warning: 'fa-exclamation-triangle',
    info: 'fa-info-circle'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type]} toast-icon"></i>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
    </div>
    <button class="toast-close" onclick="removeToast(this.parentElement)">
      <i class="fas fa-times"></i>
    </button>
  `;

  document.getElementById('toastContainer').appendChild(toast);

  setTimeout(() => removeToast(toast), duration);
  return toast;
}

function removeToast(toastEl) {
  if (!toastEl || toastEl.classList.contains('removing')) return;
  toastEl.classList.add('removing');
  setTimeout(() => toastEl.remove(), 300);
}

/* ============================================================
   2. CONFIRMATION DIALOG
   ============================================================ */

let _confirmCallback = null;

function showConfirm(title, msg, callback, danger = true) {
  _confirmCallback = callback;
  document.getElementById('confirmModalTitle').textContent = title;
  document.getElementById('confirmModalMsg').textContent = msg;
  const btn = document.getElementById('confirmModalOkBtn');
  btn.className = danger ? 'btn-filter-primary' : 'btn-filter-primary';
  btn.style.background = danger ? 'var(--danger)' : 'var(--primary)';
  document.getElementById('confirmModalOverlay').classList.add('active');
}

function confirmModalOk() {
  document.getElementById('confirmModalOverlay').classList.remove('active');
  if (_confirmCallback) { _confirmCallback(); _confirmCallback = null; }
}

function confirmModalCancel() {
  document.getElementById('confirmModalOverlay').classList.remove('active');
  _confirmCallback = null;
}

/* ============================================================
   3. SIDEBAR QUEUE BADGE
   ============================================================ */

function updateQueueBadge() {
  const queueCount = state.chats.filter(c => c.status === 'queue').length;
  const badge = document.getElementById('sidebarQueueBadge');
  if (!badge) return;

  if (queueCount > 0) {
    badge.textContent = queueCount;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

/* ============================================================
   4. WAIT TIMER ON CHAT ITEMS
   ============================================================ */

// Timestamps of when each chat entered the queue
const chatQueueTimestamps = {};

function getChatWaitDisplay(chatId) {
  if (!chatQueueTimestamps[chatId]) {
    chatQueueTimestamps[chatId] = Date.now() - Math.floor(Math.random() * 8 * 60 * 1000);
  }
  const elapsed = Math.floor((Date.now() - chatQueueTimestamps[chatId]) / 1000);
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;

  let label = '';
  if (mins > 0) {
    label = `${mins}m ${secs}s`;
  } else {
    label = `${secs}s`;
  }

  return { label, urgent: mins >= 5 };
}

function startWaitTimerUpdater() {
  setInterval(() => {
    document.querySelectorAll('.chat-wait-timer').forEach(el => {
      const chatId = parseInt(el.dataset.chatId);
      if (!isNaN(chatId)) {
        const { label, urgent } = getChatWaitDisplay(chatId);
        el.textContent = `⏱ ${label}`;
        el.classList.toggle('urgent', urgent);
      }
    });
    updateQueueBadge();
  }, 1000);
}

/* ============================================================
   5. QUICK REPLIES PANEL
   ============================================================ */

const quickReplies = [
  { title: 'Boas-vindas', text: 'Olá! Tudo bem? Sou o(a) {{agente}} e estou aqui para te ajudar. 😊' },
  { title: 'Aguardar um momento', text: 'Por favor, aguarde um momento enquanto verifico as informações para você.' },
  { title: 'Encerrar atendimento', text: 'Fico feliz em ter ajudado! Se precisar de mais alguma coisa, é só chamar. Tenha um ótimo dia! 😊' },
  { title: 'Transferir para setor', text: 'Vou transferir seu atendimento para o setor responsável. Aguarde um instante.' },
  { title: 'Solicitar CPF/CNPJ', text: 'Para prosseguir, por favor, me informe seu CPF ou CNPJ.' },
  { title: 'Link de pagamento', text: 'Segue o link para realizar o pagamento: [link]. Qualquer dúvida estou à disposição!' },
];

function toggleQuickReplies() {
  const panel = document.getElementById('quickRepliesPanel');
  if (!panel) return;
  panel.classList.toggle('open');
}

function useQuickReply(text) {
  const input = document.getElementById('chatInput');
  if (input) {
    const agentName = state.user.name.split(' ')[0];
    input.value = text.replace('{{agente}}', agentName);
    input.focus();
  }
  const panel = document.getElementById('quickRepliesPanel');
  if (panel) panel.classList.remove('open');
}

function renderQuickRepliesPanel() {
  const panel = document.getElementById('quickRepliesPanel');
  if (!panel) return;
  panel.innerHTML = `
    <div class="quick-replies-header">
      <i class="fas fa-bolt"></i> Respostas Rápidas
    </div>
    ${quickReplies.map(r => `
      <div class="quick-reply-item" onclick="useQuickReply('${r.text.replace(/'/g, "\\'")}')">
        <div class="quick-reply-title">${r.title}</div>
        <div class="quick-reply-preview">${r.text}</div>
      </div>
    `).join('')}
  `;
}

/* ============================================================
   6. LOCAL STORAGE PERSISTENCE
   ============================================================ */

function saveStateToStorage() {
  try {
    const toSave = {
      theme: state.theme,
      user: state.user,
      chats: state.chats,
      agents: state.agents,
      depts: state.depts,
      products: state.products,
      campaigns: state.campaigns,
      scheduledMessages: state.scheduledMessages,
      internalChats: state.internalChats,
    };
    localStorage.setItem('ouro_crm_state', JSON.stringify(toSave));
  } catch (e) {
    console.warn('Could not save state:', e);
  }
}

function loadStateFromStorage() {
  try {
    const saved = localStorage.getItem('ouro_crm_state');
    if (!saved) return;
    const parsed = JSON.parse(saved);

    // Merge carefully — only override defined keys
    if (parsed.theme) state.theme = parsed.theme;
    if (parsed.user) state.user = { ...state.user, ...parsed.user };
    if (Array.isArray(parsed.chats) && parsed.chats.length > 0) state.chats = parsed.chats;
    if (Array.isArray(parsed.agents) && parsed.agents.length > 0) state.agents = parsed.agents;
    if (Array.isArray(parsed.depts) && parsed.depts.length > 0) state.depts = parsed.depts;
    if (Array.isArray(parsed.products) && parsed.products.length > 0) state.products = parsed.products;
    if (Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0) state.campaigns = parsed.campaigns;
    if (Array.isArray(parsed.scheduledMessages)) state.scheduledMessages = parsed.scheduledMessages;
    if (parsed.internalChats) state.internalChats = parsed.internalChats;
  } catch (e) {
    console.warn('Could not load state:', e);
  }
}

// Auto-save every 30s and on key state changes
setInterval(saveStateToStorage, 30000);

/* ============================================================
   7. CSV EXPORT FROM DASHBOARD
   ============================================================ */

function exportDashboardCSV() {
  // Defensive: access state safely
  const chats = (typeof state !== 'undefined' && Array.isArray(state.chats)) ? state.chats : [];
  const filterCanal = document.getElementById('filterCanal')?.value || 'todos';

  let data = chats;
  if (filterCanal !== 'todos') {
    data = data.filter(c => c.channel === filterCanal);
  }

  const statusLabel = (s) => {
    if (s === 'queue') return 'Aguardando';
    if (s === 'active') return 'Em atendimento';
    return 'Encerrado';
  };

  const headers = ['Nome', 'Telefone', 'Email', 'Canal', 'Status', 'Tags', 'Mensagens'];
  const rows = data.map(c => [
    `"${(c.name || '').replace(/"/g, '')}"`,
    `"${c.phone || ''}"`,
    `"${c.email || ''}"`,
    c.channel || '',
    statusLabel(c.status),
    `"${(c.tags || []).join(', ')}"`,
    c.messages ? c.messages.length : 0
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ouro_relatorio_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Exportado com sucesso!', `${data.length} contato(s) exportado(s) para CSV.`, 'success');
}

/* ============================================================
   8. DEBOUNCED SEARCH
   ============================================================ */

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Override filterChatsList to be debounced
const _originalFilterChatsList = window.filterChatsList;
window.filterChatsList = debounce(function () {
  if (typeof renderChatsList === 'function') renderChatsList();
}, 300);

/* ============================================================
   9. AGENT STATUS DROPDOWN
   ============================================================ */

let currentAgentStatus = 'online';

function toggleAgentStatusMenu() {
  const menu = document.getElementById('agentStatusMenu');
  if (menu) menu.classList.toggle('open');
}

function setAgentStatus(status) {
  currentAgentStatus = status;
  const labels = { online: 'Online', busy: 'Ocupado', away: 'Ausente' };
  const colors = { online: 'var(--success)', busy: 'var(--warning)', away: '#64748b' };

  // Update sidebar dot
  const dot = document.querySelector('.status-dot');
  if (dot) dot.style.background = colors[status];

  // Update trigger label
  const label = document.getElementById('agentStatusLabel');
  if (label) label.textContent = labels[status];

  // Update options
  document.querySelectorAll('.agent-status-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.status === status);
  });

  // Close menu
  const menu = document.getElementById('agentStatusMenu');
  if (menu) menu.classList.remove('open');

  showToast('Status atualizado', `Seu status foi alterado para ${labels[status]}.`, 'info');
  saveStateToStorage();
}

/* ============================================================
   10. KEYBOARD SHORTCUTS
   ============================================================ */

document.addEventListener('keydown', function (e) {
  // Ctrl+K → Search Spotlight
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    openSearchSpotlight();
    return;
  }

  // Esc → Close any modal / spotlight / quick replies
  if (e.key === 'Escape') {
    closeSearchSpotlight();
    const panel = document.getElementById('quickRepliesPanel');
    if (panel) panel.classList.remove('open');
    const menus = document.querySelectorAll('.modal-overlay.active, .confirm-modal-overlay.active');
    menus.forEach(m => m.classList.remove('active'));
    const statusMenu = document.getElementById('agentStatusMenu');
    if (statusMenu) statusMenu.classList.remove('open');
    return;
  }
});

/* ============================================================
   11. SEARCH SPOTLIGHT (Ctrl+K)
   ============================================================ */

const spotlightPages = [
  { label: 'Painel', icon: 'fa-chart-bar', target: 'pagePainel' },
  { label: 'Atendimentos', icon: 'fa-comments', target: 'pageConversasAtendimentos' },
  { label: 'Mensagens Agendadas', icon: 'fa-clock', target: 'pageConversasScheduled' },
  { label: 'Chat Interno', icon: 'fa-users', target: 'pageConversasInternalChat' },
  { label: 'Campanhas', icon: 'fa-bullhorn', target: 'pageCampanhas' },
  { label: 'Fluxos', icon: 'fa-sitemap', target: 'pageFluxos' },
  { label: 'Equipe', icon: 'fa-user-friends', target: 'pageEquipe' },
  { label: 'Preferências do Shop', icon: 'fa-store', target: 'pageShopPreferences' },
  { label: 'Catálogo de Produtos', icon: 'fa-box', target: 'pageShopCatalog' },
  { label: 'Perfil do Usuário', icon: 'fa-user', target: 'pageHabilidadesPerfil' },
  { label: 'Horários de Atendimento', icon: 'fa-calendar', target: 'pageHabilidadesSchedules' },
  { label: 'Pesquisa de Satisfação', icon: 'fa-star', target: 'pageHabilidadesSurvey' },
  { label: 'Configurações Gerais', icon: 'fa-cog', target: 'pageConfigGeneral' },
  { label: 'Modelos de Mensagem', icon: 'fa-envelope', target: 'pageConfigTemplates' },
  { label: 'Integrações', icon: 'fa-plug', target: 'pageConfigIntegrations' },
  { label: 'Central de Ajuda', icon: 'fa-question-circle', target: 'pageCentralAjuda' },
];

let selectedSpotlightIndex = 0;

function openSearchSpotlight() {
  const overlay = document.getElementById('searchSpotlightOverlay');
  if (!overlay) return;
  overlay.classList.add('active');
  const input = document.getElementById('spotlightInput');
  if (input) { input.value = ''; input.focus(); }
  renderSpotlightResults('');
  selectedSpotlightIndex = 0;
}

function closeSearchSpotlight() {
  const overlay = document.getElementById('searchSpotlightOverlay');
  if (overlay) overlay.classList.remove('active');
}

function renderSpotlightResults(query) {
  const container = document.getElementById('spotlightResults');
  if (!container) return;

  const filtered = query
    ? spotlightPages.filter(p => p.label.toLowerCase().includes(query.toLowerCase()))
    : spotlightPages;

  if (filtered.length === 0) {
    container.innerHTML = `<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:13px;">Nenhum resultado encontrado.</div>`;
    return;
  }

  container.innerHTML = `
    <div class="search-spotlight-section-label">Páginas</div>
    ${filtered.map((p, i) => `
      <div class="search-spotlight-item ${i === selectedSpotlightIndex ? 'selected' : ''}"
           onclick="spotlightNavigate('${p.target}')">
        <i class="fas ${p.icon}"></i>
        ${p.label}
      </div>
    `).join('')}
  `;
}

function spotlightNavigate(target) {
  closeSearchSpotlight();
  if (typeof switchView === 'function') {
    switchView(target, null);
    // Also activate the right sidebar link
    setTimeout(() => {
      const link = document.querySelector(`[data-target="${target}"]`);
      if (link) link.classList.add('active');
    }, 100);
  }
}

/* ============================================================
   12. HELP CENTER (SURI-INSPIRED)
   ============================================================ */

const helpData = {
  categories: [
    {
      id: 'painel',
      icon: '📊',
      iconBg: '#eef2ff',
      iconColor: 'var(--primary)',
      title: 'Painel e Relatórios',
      desc: 'Métricas de atendimento, gráficos de conversas e exportação de dados.',
      count: 5,
      articles: [
        {
          title: 'Como interpretar os KPIs do Painel',
          content: `
            <h2>Entendendo os KPIs do Painel</h2>
            <p>O Painel da plataforma Ouro exibe os principais indicadores de performance (KPIs) do seu atendimento em tempo real.</p>
            <h3>Contatos</h3>
            <p>Total de contatos únicos que interagiram no período selecionado, incluindo todos os canais.</p>
            <h3>Ativas</h3>
            <p>Conversas atualmente em andamento com um agente humano assumindo o atendimento.</p>
            <h3>Marketing / Utilidade / Autenticação</h3>
            <p>Classificação das conversas iniciadas via templates do WhatsApp Business API, conforme as categorias da Meta.</p>
            <div class="tip-box"><strong>💡 Dica</strong> Use os filtros de Canal e Data para refinar as métricas e obter insights mais precisos por período ou plataforma.</div>
          `
        },
        {
          title: 'Exportando relatórios em CSV',
          content: `
            <h2>Exportar Relatório em CSV</h2>
            <p>Você pode baixar um arquivo CSV com todos os dados filtrados do Painel clicando no botão <strong>Exportar</strong>.</p>
            <h3>O que é exportado?</h3>
            <ul>
              <li>Nome do contato</li>
              <li>Telefone e e-mail</li>
              <li>Canal de atendimento</li>
              <li>Status (Aguardando, Em atendimento, Encerrado)</li>
              <li>Tags associadas</li>
              <li>Quantidade de mensagens</li>
            </ul>
            <div class="tip-box"><strong>💡 Dica</strong> Aplique os filtros de canal e data antes de exportar para obter apenas os dados do período desejado.</div>
          `
        },
        {
          title: 'Gráfico de Contatos por Dia',
          content: `
            <h2>Gráfico de Contatos por Dia</h2>
            <p>O gráfico de linha exibe a evolução diária de contatos, atendimentos e campanhas no período selecionado.</p>
            <h3>Abas do gráfico</h3>
            <ul>
              <li><strong>Conversas</strong> — quantidade de contatos recebidos por dia</li>
              <li><strong>Atendimentos</strong> — tempo médio de espera na fila em minutos</li>
              <li><strong>Marketing</strong> — cliques e aberturas das campanhas enviadas</li>
            </ul>
          `
        },
        {
          title: 'Filtrando por Canal e Período',
          content: `
            <h2>Filtros do Painel</h2>
            <p>Use os filtros disponíveis no topo do Painel para segmentar os dados:</p>
            <ul>
              <li><strong>Canal</strong> — WhatsApp, Instagram, Webchat ou Todos</li>
              <li><strong>Início / Fim</strong> — selecione o intervalo de datas</li>
            </ul>
            <p>Após configurar os filtros, clique em <strong>Atualizar</strong> para aplicar.</p>
          `
        },
        {
          title: 'Indicadores de Tendência (↑↓)',
          content: `
            <h2>Indicadores de Tendência</h2>
            <p>Cada card de métrica exibe uma seta indicando a variação percentual em relação ao período anterior:</p>
            <ul>
              <li>🟢 Seta para cima = crescimento positivo</li>
              <li>🔴 Seta para baixo = queda em relação ao período anterior</li>
            </ul>
          `
        }
      ]
    },
    {
      id: 'conversas',
      icon: '💬',
      iconBg: '#ecfdf5',
      iconColor: 'var(--success)',
      title: 'Conversas',
      desc: 'Gerenciar atendimentos, filas de espera, chat interno e mensagens agendadas.',
      count: 7,
      articles: [
        {
          title: 'Como assumir um atendimento da fila',
          content: `
            <h2>Assumindo um Atendimento</h2>
            <p>Quando um cliente entra na fila de espera (<em>Aguardando</em>), qualquer agente autorizado pode assumir o atendimento.</p>
            <h3>Passo a passo</h3>
            <ol>
              <li>Acesse <strong>Conversas → Atendimentos</strong></li>
              <li>Clique na aba <strong>Aguardando</strong></li>
              <li>Selecione o contato na lista</li>
              <li>Clique em <strong>Assumir Atendimento</strong> no cabeçalho da janela de chat</li>
            </ol>
            <div class="tip-box"><strong>💡 Dica</strong> Você também pode digitar uma mensagem diretamente — o sistema assume o atendimento automaticamente ao enviar a primeira resposta.</div>
          `
        },
        {
          title: 'Transferindo um atendimento',
          content: `
            <h2>Transferência de Atendimento</h2>
            <p>Para transferir uma conversa para outro departamento ou agente:</p>
            <ol>
              <li>Abra a conversa no painel de Atendimentos</li>
              <li>Clique no botão <strong>Transferir</strong></li>
              <li>Selecione o <strong>Departamento</strong> de destino</li>
              <li>Opcionalmente, selecione um <strong>Agente</strong> específico</li>
            </ol>
            <h3>Arquivar ao transferir</h3>
            <p>Marque a opção <em>Arquivar ao transferir</em> para enviar o contato sem o histórico de conversa atual. O histórico não é perdido e pode ser consultado na ficha do cliente.</p>
          `
        },
        {
          title: 'Adicionando Tags ao contato',
          content: `
            <h2>Etiquetas (Tags)</h2>
            <p>Tags ajudam a categorizar e filtrar atendimentos rapidamente.</p>
            <h3>Como adicionar</h3>
            <ol>
              <li>Com uma conversa aberta, veja o painel direito</li>
              <li>Na seção <strong>Etiquetas</strong>, digite a tag no campo e clique em <strong>Add</strong></li>
            </ol>
            <p>Para remover uma tag, clique no <strong>X</strong> ao lado dela.</p>
          `
        },
        {
          title: 'Notas Internas',
          content: `
            <h2>Notas Internas</h2>
            <p>Use as Notas Internas para registrar observações sobre o cliente. Elas são visíveis apenas para a equipe interna e nunca são enviadas ao cliente.</p>
            <p>As notas são salvas automaticamente ao clicar fora do campo.</p>
          `
        },
        {
          title: 'Mensagens Agendadas',
          content: `
            <h2>Mensagens Agendadas</h2>
            <p>A seção de Mensagens Agendadas exibe todos os disparos programados para futura entrega.</p>
            <h3>O que é exibido?</h3>
            <ul>
              <li>Data e hora do disparo</li>
              <li>Contato de destino</li>
              <li>Canal (WhatsApp, Instagram)</li>
              <li>Modelo de mensagem utilizado</li>
              <li>Agente que criou o agendamento</li>
            </ul>
            <p>Para cancelar um agendamento, clique no botão <strong>Cancelar</strong> na coluna Ações.</p>
          `
        },
        {
          title: 'Chat Interno com a Equipe',
          content: `
            <h2>Chat Interno</h2>
            <p>O Chat Interno permite comunicação em tempo real entre os membros da equipe sem que os clientes vejam as mensagens.</p>
            <h3>Como usar</h3>
            <ol>
              <li>Acesse <strong>Conversas → Chat Interno</strong></li>
              <li>Selecione um colega na lista à esquerda</li>
              <li>Digite e envie mensagens normalmente</li>
            </ol>
            <p>O status de cada agente (Online, Ocupado, Ausente) é exibido ao lado do nome.</p>
          `
        },
        {
          title: 'Respostas Rápidas',
          content: `
            <h2>Respostas Rápidas</h2>
            <p>Respostas rápidas são snippets de texto pré-definidos para agilizar o atendimento.</p>
            <h3>Como usar</h3>
            <ol>
              <li>No chat de atendimento, clique no ícone de <strong>raio (⚡)</strong> na barra de ferramentas</li>
              <li>Escolha a resposta rápida desejada na lista</li>
              <li>O texto é inserido no campo de mensagem automaticamente</li>
              <li>Edite se necessário e envie</li>
            </ol>
          `
        }
      ]
    },
    {
      id: 'fluxos',
      icon: '🤖',
      iconBg: '#fef3c7',
      iconColor: 'var(--warning)',
      title: 'Fluxos (Bot)',
      desc: 'Construir e configurar fluxos automáticos de resposta do chatbot.',
      count: 4,
      articles: [
        {
          title: 'Criando um fluxo simples',
          content: `
            <h2>Criando um Fluxo Simples</h2>
            <p>Os fluxos definem como o bot responde automaticamente às mensagens dos clientes.</p>
            <h3>Tipos de blocos disponíveis</h3>
            <ul>
              <li><strong>Bloco Mensagem</strong> — envia uma mensagem de texto</li>
              <li><strong>Bloco Menu (Opções)</strong> — apresenta um menu com opções ao cliente</li>
              <li><strong>Bloco Humano</strong> — redireciona para a fila de atendimento humano</li>
            </ul>
            <h3>Passo a passo</h3>
            <ol>
              <li>Acesse <strong>Fluxos</strong> no menu lateral</li>
              <li>Clique em <strong>+ Bloco Mensagem</strong> para adicionar um nó</li>
              <li>Edite o texto da mensagem no bloco</li>
              <li>Selecione para qual bloco o fluxo deve avançar no campo <em>Direcionar para</em></li>
              <li>Clique em <strong>Salvar Fluxo</strong></li>
            </ol>
          `
        },
        {
          title: 'Configurando menus de opções',
          content: `
            <h2>Menus de Opções</h2>
            <p>O Bloco Menu permite criar um menu interativo com múltiplas opções para o cliente responder.</p>
            <p>Cada opção pode direcionar o fluxo para um bloco diferente, permitindo ramificações no atendimento.</p>
          `
        },
        {
          title: 'Transbordo para humano',
          content: `
            <h2>Bloco de Transbordo Humano</h2>
            <p>O Bloco Humano encerra o atendimento automatizado e coloca o cliente na fila de espera para um agente.</p>
            <p>Quando ativado, o cliente aparecerá na aba <strong>Aguardando</strong> da tela de Atendimentos.</p>
          `
        },
        {
          title: 'Arrastando e conectando blocos',
          content: `
            <h2>Drag & Drop no Construtor de Fluxos</h2>
            <p>Todos os blocos podem ser arrastados livremente pelo canvas. As conexões entre blocos são desenhadas automaticamente como linhas Bezier.</p>
            <h3>Dicas</h3>
            <ul>
              <li>Arraste pelo cabeçalho do bloco (não pelos inputs)</li>
              <li>As linhas azuis representam conexões simples e as linhas âmbar representam ramificações de menu</li>
              <li>Use o botão de lixeira no topo direito de cada bloco para removê-lo</li>
            </ul>
          `
        }
      ]
    },
    {
      id: 'habilidades',
      icon: '⚙️',
      iconBg: '#f3e8ff',
      iconColor: '#7c3aed',
      title: 'Habilidades',
      desc: 'Pesquisa de satisfação, horários, encerramento automático e regras de distribuição.',
      count: 5,
      articles: [
        {
          title: 'Pesquisa de Satisfação (CSAT)',
          content: `
            <h2>Pesquisa de Satisfação</h2>
            <p>O CSAT (Customer Satisfaction Score) é enviado automaticamente ao cliente após o encerramento do atendimento.</p>
            <h3>Configurações disponíveis</h3>
            <ul>
              <li>Quando enviar (após encerramento humano, bot ou manual)</li>
              <li>Texto da mensagem de pesquisa</li>
              <li>Mensagem de agradecimento</li>
            </ul>
            <p>Os resultados dos últimos 30 dias são exibidos no painel de Resultados.</p>
          `
        },
        {
          title: 'Horários de Atendimento',
          content: `
            <h2>Horários de Atendimento</h2>
            <p>Configure os dias e horários em que sua equipe está disponível para atender.</p>
            <p>Fora do horário configurado, o bot pode continuar respondendo automaticamente com uma mensagem personalizada de ausência.</p>
          `
        },
        {
          title: 'Encerramento Automático por Inatividade',
          content: `
            <h2>Encerramento por Inatividade</h2>
            <p>Configure o sistema para encerrar automaticamente atendimentos sem interação por um período determinado.</p>
            <h3>Parâmetros</h3>
            <ul>
              <li>Tempo de inatividade para aviso (em minutos)</li>
              <li>Tempo para encerrar após o aviso</li>
              <li>Mensagem de aviso enviada ao cliente</li>
            </ul>
          `
        },
        {
          title: 'Regras de Distribuição de Atendimento',
          content: `
            <h2>Distribuição de Atendimentos</h2>
            <p>Defina como novos atendimentos são distribuídos entre os agentes disponíveis.</p>
            <h3>Modos disponíveis</h3>
            <ul>
              <li><strong>Rodízio</strong> — distribui de forma equilibrada entre os agentes</li>
              <li><strong>Manual</strong> — agentes puxam os atendimentos da fila</li>
              <li><strong>Menos ocupado</strong> — prioriza o agente com menor fila</li>
            </ul>
          `
        },
        {
          title: 'Arquivamento de Atendimentos',
          content: `
            <h2>Arquivamento Automático</h2>
            <p>Configure as regras para arquivamento automático de atendimentos encerrados e contatos inativos.</p>
            <p>O período de retenção de dados pode ser configurado de acordo com a LGPD.</p>
          `
        }
      ]
    },
    {
      id: 'campanhas',
      icon: '📣',
      iconBg: '#fce7f3',
      iconColor: '#db2777',
      title: 'Campanhas',
      desc: 'Criar e monitorar campanhas de marketing via WhatsApp e Instagram.',
      count: 4,
      articles: [
        {
          title: 'Criando uma Nova Campanha',
          content: `
            <h2>Criando uma Nova Campanha</h2>
            <p>Campanhas permitem disparar mensagens em massa usando templates aprovados pelo WhatsApp Business API.</p>
            <h3>Passo a passo</h3>
            <ol>
              <li>Acesse <strong>Campanhas</strong> no menu lateral</li>
              <li>Clique em <strong>+ Nova Campanha</strong></li>
              <li>Preencha o nome e selecione o canal</li>
              <li>Faça upload da lista de contatos em formato CSV</li>
              <li>Selecione o modelo de mensagem</li>
              <li>Clique em <strong>Salvar</strong></li>
            </ol>
            <div class="tip-box"><strong>📋 Formato do CSV</strong> O arquivo deve conter ao menos a coluna <strong>Número</strong> com os telefones no formato internacional (com DDI).</div>
          `
        },
        {
          title: 'Entendendo as Métricas de Campanha',
          content: `
            <h2>Métricas de Campanha</h2>
            <ul>
              <li><strong>Contatos</strong> — total de destinatários na lista</li>
              <li><strong>Enviados</strong> — mensagens efetivamente enviadas</li>
              <li><strong>Entregues</strong> — mensagens confirmadas como entregues</li>
              <li><strong>Lidos</strong> — mensagens abertas pelo destinatário</li>
              <li><strong>Respondidas</strong> — contatos que interagiram</li>
              <li><strong>Erros</strong> — falhas no envio</li>
            </ul>
          `
        },
        {
          title: 'Agendando uma Campanha',
          content: `
            <h2>Agendar Campanha</h2>
            <p>Marque a opção <strong>Agendar Campanha</strong> no formulário de criação e selecione a data e hora desejadas para o disparo automático.</p>
          `
        },
        {
          title: 'Configurando o Comportamento de Resposta',
          content: `
            <h2>Comportamento de Resposta</h2>
            <p>Define o que acontece quando um contato responde à campanha:</p>
            <ul>
              <li><strong>Transbordar</strong> — cria um atendimento no departamento selecionado</li>
              <li><strong>Fluxo do Bot</strong> — responde automaticamente com o fluxo configurado</li>
            </ul>
          `
        }
      ]
    },
    {
      id: 'configuracoes',
      icon: '🔧',
      iconBg: '#dcfce7',
      iconColor: '#16a34a',
      title: 'Configurações',
      desc: 'Configurar a plataforma, integrações de canais, templates e plano.',
      count: 6,
      articles: [
        {
          title: 'Configurações Gerais da Plataforma',
          content: `
            <h2>Configurações Gerais</h2>
            <p>Em Configurações → Geral você pode ajustar:</p>
            <ul>
              <li>Nome do Bot / Assistente</li>
              <li>Nome da Empresa</li>
              <li>Fuso horário e Idioma</li>
              <li>API Key para integrações externas</li>
              <li>Cores e nome do Widget de Webchat</li>
            </ul>
          `
        },
        {
          title: 'Conectando canais (WhatsApp, Instagram)',
          content: `
            <h2>Conectando Canais</h2>
            <p>Acesse <strong>Configurações → Integrações</strong> para gerenciar os canais conectados.</p>
            <h3>WhatsApp Business API</h3>
            <p>Clique em <strong>Conectar</strong> e siga o fluxo de autenticação do Facebook Business Manager.</p>
            <h3>Instagram Direct</h3>
            <p>Conecte a conta do Instagram vinculada à sua Página do Facebook.</p>
          `
        },
        {
          title: 'Modelos de Mensagem (Templates)',
          content: `
            <h2>Modelos de Mensagem</h2>
            <p>Os templates são mensagens pré-aprovadas pela Meta para uso no WhatsApp Business API fora da janela de 24h.</p>
            <p>Em <strong>Configurações → Modelos de Mensagem</strong> você visualiza todos os templates aprovados e pode testá-los antes de usar em campanhas.</p>
          `
        },
        {
          title: 'Gerenciando Usuários e Funções',
          content: `
            <h2>Usuários e Funções</h2>
            <p>Gerencie os atendentes em <strong>Equipe</strong>. Cada usuário pode ter uma das funções:</p>
            <ul>
              <li><strong>Atendente</strong> — acessa a fila e realiza atendimentos</li>
              <li><strong>Gerente</strong> — visualiza relatórios e configurações</li>
              <li><strong>Administrador</strong> — acesso total à plataforma</li>
            </ul>
          `
        },
        {
          title: 'Configurando o Widget de Webchat',
          content: `
            <h2>Widget de Webchat</h2>
            <p>Em <strong>Configurações → Geral</strong>, na seção Webchat Widget, você pode:</p>
            <ul>
              <li>Alterar a cor principal</li>
              <li>Definir o nome do assistente</li>
              <li>Personalizar a mensagem de boas-vindas</li>
              <li>Escolher a posição do widget (canto inferior direito/esquerdo)</li>
            </ul>
            <p>A pré-visualização é atualizada em tempo real enquanto você edita.</p>
          `
        },
        {
          title: 'Meu Plano e Faturamento',
          content: `
            <h2>Meu Plano</h2>
            <p>Em <strong>Configurações → Meu Plano</strong> você encontra:</p>
            <ul>
              <li>Detalhes do plano atual e data de renovação</li>
              <li>Uso de atendentes, conversas e campanhas no período</li>
              <li>Histórico de faturas para download</li>
            </ul>
          `
        }
      ]
    }
  ]
};

// Help Center State
let helpState = {
  view: 'home', // 'home' | 'category' | 'article'
  currentCategoryId: null,
  currentArticleIndex: null,
  searchQuery: ''
};

function renderHelpCenter() {
  const page = document.getElementById('pageCentralAjuda');
  if (!page) return;

  // Clear page content dynamically
  page.innerHTML = '';

  if (helpState.view === 'home') {
    renderHelpHome(page);
  } else if (helpState.view === 'category') {
    renderHelpCategory(page);
  } else if (helpState.view === 'article') {
    renderHelpArticle(page);
  }
}

function renderHelpHome(container) {
  const filtered = helpState.searchQuery
    ? helpData.categories.filter(c =>
        c.title.toLowerCase().includes(helpState.searchQuery.toLowerCase()) ||
        c.desc.toLowerCase().includes(helpState.searchQuery.toLowerCase()) ||
        c.articles.some(a => a.title.toLowerCase().includes(helpState.searchQuery.toLowerCase()))
      )
    : helpData.categories;

  container.innerHTML = `
    <!-- Hero -->
    <div class="help-hero">
      <div class="help-hero-title">Central de Ajuda — Ouro</div>
      <div class="help-hero-sub">Como podemos te ajudar hoje?</div>
      <div class="help-search-bar">
        <i class="fas fa-search"></i>
        <input
          type="text"
          id="helpSearchInput"
          placeholder="Pesquisar artigos, tutoriais..."
          value="${helpState.searchQuery}"
          oninput="helpSearchChange(this.value)"
        >
      </div>
    </div>

    <!-- Categories Grid -->
    ${helpState.searchQuery && filtered.length === 0
      ? `<div style="text-align:center; padding:48px; color:var(--text-muted);">
           <i class="fas fa-search" style="font-size:32px; margin-bottom:12px; display:block;"></i>
           Nenhuma categoria encontrada para "<strong>${helpState.searchQuery}</strong>".
         </div>`
      : `<div class="help-categories-grid">
           ${filtered.map(cat => `
             <div class="help-category-card" onclick="openHelpCategory('${cat.id}')">
               <div class="help-category-icon" style="background:${cat.iconBg}; font-size:22px;">
                 ${cat.icon}
               </div>
               <div class="help-category-title">${cat.title}</div>
               <div class="help-category-desc">${cat.desc}</div>
               <div class="help-cat-footer">
                 <span class="help-cat-count">${cat.count} artigos</span>
                 <i class="fas fa-chevron-right help-cat-arrow"></i>
               </div>
             </div>
           `).join('')}
         </div>`
    }

    <!-- FAQ Section -->
    <div class="section-card">
      <h3><i class="fas fa-question-circle"></i> Perguntas Frequentes</h3>
      <div style="margin-top:16px;">
        ${[
          { q: 'Como conectar o WhatsApp Business API?', a: 'Acesse Configurações → Integrações → WhatsApp. Clique em Conectar e siga o fluxo de autenticação do Facebook Business Manager.' },
          { q: 'Como criar fluxos automáticos de resposta?', a: 'Acesse Fluxos no menu lateral. Use os botões para adicionar blocos (Mensagem, Menu, Humano), conecte-os e clique em Salvar Fluxo.' },
          { q: 'Como cadastrar novos atendentes?', a: 'Acesse Equipe → clique em Adicionar Atendente. Insira nome, e-mail, função e departamento.' },
          { q: 'Como exportar um relatório de atendimentos?', a: 'No Painel, aplique os filtros desejados e clique no botão Exportar para baixar um arquivo CSV.' },
          { q: 'Como usar o atalho de teclado Ctrl+K?', a: 'Pressione Ctrl+K em qualquer tela para abrir a busca rápida de páginas da plataforma.' }
        ].map((faq, i) => `
          <div class="faq-item" id="faq-${i}">
            <div class="faq-question" onclick="toggleFaq('faq-${i}')">
              <span>${faq.q}</span>
              <i class="fas fa-chevron-right"></i>
            </div>
            <div class="faq-answer">${faq.a}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function helpSearchChange(val) {
  helpState.searchQuery = val;
  renderHelpCenter();
  // Refocus after re-render
  const input = document.getElementById('helpSearchInput');
  if (input) { input.focus(); input.setSelectionRange(val.length, val.length); }
}

function openHelpCategory(categoryId) {
  helpState.view = 'category';
  helpState.currentCategoryId = categoryId;
  helpState.currentArticleIndex = null;
  renderHelpCenter();
}

function renderHelpCategory(container) {
  const cat = helpData.categories.find(c => c.id === helpState.currentCategoryId);
  if (!cat) return;

  container.innerHTML = `
    <div class="help-breadcrumb">
      <span onclick="openHelpHome()"><i class="fas fa-home"></i> Central de Ajuda</span>
      <i class="fas fa-chevron-right" style="font-size:9px;"></i>
      <span class="current">${cat.title}</span>
    </div>

    <div style="display:flex; align-items:center; gap:16px; margin-bottom:28px;">
      <div class="help-category-icon" style="background:${cat.iconBg}; font-size:28px; width:56px; height:56px;">
        ${cat.icon}
      </div>
      <div>
        <h1 style="font-size:22px; font-weight:800;">${cat.title}</h1>
        <p style="color:var(--text-muted); font-size:13px; margin-top:4px;">${cat.desc}</p>
      </div>
    </div>

    <div class="help-articles-grid">
      ${cat.articles.map((article, i) => `
        <button class="help-article-btn" onclick="openHelpArticle('${cat.id}', ${i})">
          ${article.title}
          <i class="fas fa-chevron-right"></i>
        </button>
      `).join('')}
    </div>
  `;
}

function openHelpArticle(categoryId, articleIndex) {
  helpState.view = 'article';
  helpState.currentCategoryId = categoryId;
  helpState.currentArticleIndex = articleIndex;
  renderHelpCenter();
}

function renderHelpArticle(container) {
  const cat = helpData.categories.find(c => c.id === helpState.currentCategoryId);
  if (!cat) return;
  const article = cat.articles[helpState.currentArticleIndex];
  if (!article) return;

  const prevArticle = helpState.currentArticleIndex > 0 ? cat.articles[helpState.currentArticleIndex - 1] : null;
  const nextArticle = helpState.currentArticleIndex < cat.articles.length - 1 ? cat.articles[helpState.currentArticleIndex + 1] : null;

  container.innerHTML = `
    <div class="help-breadcrumb">
      <span onclick="openHelpHome()"><i class="fas fa-home"></i> Central de Ajuda</span>
      <i class="fas fa-chevron-right" style="font-size:9px;"></i>
      <span onclick="openHelpCategory('${cat.id}')">${cat.title}</span>
      <i class="fas fa-chevron-right" style="font-size:9px;"></i>
      <span class="current">${article.title}</span>
    </div>

    <div class="help-article-content">
      <h1 style="font-size:24px; font-weight:800; margin-bottom:20px;">${article.title}</h1>
      ${article.content}

      <div class="help-useful-bar">
        <span>Isso foi útil?</span>
        <button class="help-useful-btn" onclick="this.classList.add('active'); showToast('Obrigado!', 'Seu feedback nos ajuda a melhorar.', 'success')">
          <i class="fas fa-smile"></i> Sim
        </button>
        <button class="help-useful-btn" onclick="showToast('Feedback enviado', 'Vamos melhorar este artigo. Obrigado!', 'warning')">
          <i class="fas fa-meh"></i> Não
        </button>
      </div>
    </div>

    <div class="help-nav-row">
      ${prevArticle
        ? `<div class="help-nav-btn" onclick="openHelpArticle('${cat.id}', ${helpState.currentArticleIndex - 1})">
             <span class="nav-label"><i class="fas fa-arrow-left"></i> Anterior</span>
             <span class="nav-title">${prevArticle.title}</span>
           </div>`
        : '<div></div>'
      }
      ${nextArticle
        ? `<div class="help-nav-btn" onclick="openHelpArticle('${cat.id}', ${helpState.currentArticleIndex + 1})" style="text-align:right; align-items:flex-end;">
             <span class="nav-label">Próximo <i class="fas fa-arrow-right"></i></span>
             <span class="nav-title">${nextArticle.title}</span>
           </div>`
        : '<div></div>'
      }
    </div>
  `;
}

function openHelpHome() {
  helpState.view = 'home';
  helpState.currentCategoryId = null;
  helpState.currentArticleIndex = null;
  helpState.searchQuery = '';
  renderHelpCenter();
}

function toggleFaq(faqId) {
  const item = document.getElementById(faqId);
  if (item) item.classList.toggle('open');
}

/* ============================================================
   13. METRICS WITH TREND INDICATORS
   ============================================================ */

function renderMetricTrend(elementId, value, prevValue, suffix = '') {
  const el = document.getElementById(elementId);
  if (!el) return;

  const parent = el.closest('.metric-card');
  if (!parent) return;

  // Remove old trend if any
  const oldTrend = parent.querySelector('.metric-trend');
  if (oldTrend) oldTrend.remove();

  if (prevValue === undefined || prevValue === null) return;

  const trend = document.createElement('div');
  trend.className = 'metric-trend';

  if (value > prevValue) {
    const pct = prevValue === 0 ? 100 : Math.round(((value - prevValue) / prevValue) * 100);
    trend.classList.add('up');
    trend.innerHTML = `<i class="fas fa-arrow-up"></i> +${pct}% vs. período anterior`;
  } else if (value < prevValue) {
    const pct = prevValue === 0 ? 100 : Math.round(((prevValue - value) / prevValue) * 100);
    trend.classList.add('down');
    trend.innerHTML = `<i class="fas fa-arrow-down"></i> -${pct}% vs. período anterior`;
  } else {
    trend.classList.add('neutral');
    trend.innerHTML = `<i class="fas fa-minus"></i> Estável`;
  }

  parent.appendChild(trend);
}

/* ============================================================
   14. INITIALIZATION
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  // Load saved state
  loadStateFromStorage();

  // Create toast container
  if (!document.getElementById('toastContainer')) {
    const tc = document.createElement('div');
    tc.id = 'toastContainer';
    document.body.appendChild(tc);
  }

  // Start wait timer updater
  startWaitTimerUpdater();

  // Render quick replies panel content
  renderQuickRepliesPanel();

  // Add metric trends after initial dashboard render
  setTimeout(() => {
    renderMetricTrend('metricContatos', 3, 2);
    renderMetricTrend('metricAtivas', 0, 1);
    renderMetricTrend('metricMarketing', 2, 0);
    renderMetricTrend('metricUtilidade', 1, 1);
    renderMetricTrend('metricAutenticacao', 0, 0);
  }, 500);
});

// Override switchView to hook into help center rendering
const _originalSwitchView = window.switchView;
window.switchView = function (viewId, sidebarEl) {
  _originalSwitchView(viewId, sidebarEl);
  if (viewId === 'pageCentralAjuda') {
    helpState.view = 'home';
    helpState.searchQuery = '';
    setTimeout(() => renderHelpCenter(), 50);
  }
  // Save state on navigation
  saveStateToStorage();
  // Update queue badge on every view switch
  updateQueueBadge();
};

// Override deleteAgent to use confirm dialog
const _originalDeleteAgent = window.deleteAgent;
window.deleteAgent = function (index) {
  const agent = state.agents[index];
  showConfirm(
    'Remover Atendente',
    `Tem certeza que deseja remover "${agent.name}" da equipe? Esta ação não pode ser desfeita.`,
    () => {
      _originalDeleteAgent(index);
      showToast('Atendente removido', `${agent.name} foi removido da equipe.`, 'warning');
      saveStateToStorage();
    }
  );
};

// Override deleteDept
const _originalDeleteDept = window.deleteDept;
window.deleteDept = function (index) {
  const dept = state.depts[index];
  showConfirm(
    'Remover Departamento',
    `Tem certeza que deseja remover o departamento "${dept.name}"? Esta ação não pode ser desfeita.`,
    () => {
      _originalDeleteDept(index);
      showToast('Departamento removido', `${dept.name} foi removido com sucesso.`, 'warning');
      saveStateToStorage();
    }
  );
};

// Override cancelScheduledMessage
const _originalCancelScheduled = window.cancelScheduledMessage;
window.cancelScheduledMessage = function (idx) {
  const msg = state.scheduledMessages[idx];
  showConfirm(
    'Cancelar Agendamento',
    `Deseja cancelar a mensagem agendada para "${msg.contact}"?`,
    () => {
      _originalCancelScheduled(idx);
      showToast('Agendamento cancelado', 'A mensagem foi removida da fila de envio.', 'info');
      saveStateToStorage();
    }
  );
};

// Override saveFlowConfig
window.saveFlowConfig = function () {
  saveStateToStorage();
  showToast('Fluxo salvo!', 'O fluxo de bot foi salvo com sucesso.', 'success');
};

// Override saveWidgetConfig
window.saveWidgetConfig = function () {
  saveStateToStorage();
  showToast('Widget salvo!', 'Configurações do Webchat aplicadas com sucesso.', 'success');
};

// Override submitAddAgent
const _originalSubmitAddAgent = window.submitAddAgent;
window.submitAddAgent = function () {
  _originalSubmitAddAgent();
  showToast('Atendente cadastrado!', 'O novo atendente foi adicionado à equipe.', 'success');
  saveStateToStorage();
};

// Override submitAddDept
const _originalSubmitAddDept = window.submitAddDept;
window.submitAddDept = function () {
  _originalSubmitAddDept();
  showToast('Departamento criado!', 'O novo departamento está disponível para atribuição.', 'success');
  saveStateToStorage();
};

// Override submitAddProduct
const _originalSubmitAddProduct = window.submitAddProduct;
window.submitAddProduct = function () {
  const name = document.getElementById('prodName').value.trim();
  const desc = document.getElementById('prodDesc').value.trim();
  const price = document.getElementById('prodPrice').value.trim();
  if (!name || !desc || !price) {
    showToast('Campos obrigatórios', 'Preencha todos os campos antes de continuar.', 'error');
    return;
  }
  _originalSubmitAddProduct();
  showToast('Produto adicionado!', `${name} foi adicionado ao catálogo.`, 'success');
  saveStateToStorage();
};

// Override saveNewCampaign
const _originalSaveNewCampaign = window.saveNewCampaign;
window.saveNewCampaign = function () {
  const name = document.getElementById('campaignNameInput').value.trim();
  if (!name) {
    showToast('Campo obrigatório', 'Informe o nome da campanha.', 'error');
    return;
  }
  _originalSaveNewCampaign();
  showToast('Campanha criada!', 'Adicionada à fila de processamento com sucesso.', 'success');
  saveStateToStorage();
};

// Enhance simulateClientArrival to show toast
const _originalSimulateArrival = window.simulateClientArrival;
window.simulateClientArrival = function () {
  _originalSimulateArrival();
  showToast('Novo cliente na fila! 🔔', 'Um cliente do Webchat aguarda atendimento.', 'warning', 5000);
  updateQueueBadge();
};
