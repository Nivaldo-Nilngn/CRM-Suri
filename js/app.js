/* 
   Ouro Portal Clone - App Controller
   Manages core SPA logic, view routing, themes, modals, sidebar submenus, and shared state.
*/

// Application State
const state = {
  theme: 'light',
  sidebarCollapsed: false,
  user: {
    name: 'Nivaldo G Neto',
    role: 'Gerente',
    avatar: 'NN'
  },
  activeView: 'pagePainel',
  chats: [
    {
      id: 1,
      name: 'Pedro Silva',
      phone: '+55 81 98877-6655',
      email: 'pedro.silva@email.com',
      created: '02/06/2026',
      channel: 'whatsapp',
      unread: 2,
      status: 'queue', // queue, active, closed
      lastMessage: 'Queria saber se o curso tem certificado.',
      lastTime: '10:14',
      tags: ['Dúvida', 'Lead'],
      notes: 'Interessado em Engenharia de Software. Entrar em contato via fone à tarde.',
      messages: [
        { sender: 'client', text: 'Olá, bom dia!', time: '10:10' },
        { sender: 'bot', text: 'Olá! Sou a Ouro. Em que posso te ajudar hoje?', time: '10:10' },
        { sender: 'client', text: 'Queria saber se o curso tem certificado.', time: '10:14' }
      ]
    },
    {
      id: 2,
      name: 'Renata Costa',
      phone: '+55 81 99911-2233',
      email: 'renata.costa@email.com',
      created: '03/06/2026',
      channel: 'instagram',
      unread: 0,
      status: 'active',
      lastMessage: 'Perfeito, vou efetuar o pagamento agora.',
      lastTime: 'Ontem',
      tags: ['Vendas', 'Fechamento'],
      notes: 'Matrícula no curso de Design UX/UI.',
      messages: [
        { sender: 'client', text: 'Oi, quanto custa o curso de Design?', time: '15:30' },
        { sender: 'bot', text: 'Olá Renata! O investimento é de 12x de R$ 99,00.', time: '15:31' },
        { sender: 'client', text: 'Consigo desconto à vista?', time: '15:33' },
        { sender: 'agent', text: 'Olá Renata! Aqui é o Nivaldo. Consigo fazer 10% de desconto no Pix.', time: '15:35' },
        { sender: 'client', text: 'Perfeito, vou efetuar o pagamento agora.', time: '15:38' }
      ]
    },
    {
      id: 3,
      name: 'Carlos Souza',
      phone: '+55 85 98112-2334',
      email: 'carlos.financeiro@gmail.com',
      created: '04/06/2026',
      channel: 'webchat',
      unread: 0,
      status: 'active',
      lastMessage: 'Obrigado pelo suporte!',
      lastTime: '08:45',
      tags: ['Suporte', 'Financeiro'],
      notes: 'Problema com boleto vencido resolvido.',
      messages: [
        { sender: 'client', text: 'Meu boleto venceu ontem e não consigo pagar.', time: '08:35' },
        { sender: 'bot', text: 'Entendido. Encaminhando para o setor financeiro.', time: '08:36' },
        { sender: 'agent', text: 'Bom dia Carlos! Gerei a segunda via atualizada para você.', time: '08:40' },
        { sender: 'client', text: 'Obrigado pelo suporte!', time: '08:45' }
      ]
    },
    {
      id: 4,
      name: 'Lucas Santos',
      phone: '+55 11 97766-5544',
      email: 'lucas.santos@outlook.com',
      created: '01/06/2026',
      channel: 'whatsapp',
      unread: 0,
      status: 'closed',
      lastMessage: 'Atendimento encerrado pelo cliente.',
      lastTime: '02/06',
      tags: ['Suporte'],
      notes: 'Dúvidas gerais sanadas.',
      messages: [
        { sender: 'client', text: 'Quais os horários das turmas de sábado?', time: '09:00' },
        { sender: 'bot', text: 'Olá! Nossas turmas de sábado acontecem das 08:00 às 12:00 e das 13:00 às 17:00.', time: '09:01' },
        { sender: 'client', text: 'Show de bola, obrigado.', time: '09:05' }
      ]
    }
  ],
  agents: [
    { name: 'Nivaldo G Neto', email: 'nivaldo@fuctura.com.br', role: 'Gerente', dept: 'Geral', status: 'online' },
    { name: 'Maria Souza', email: 'maria@fuctura.com.br', role: 'Atendente', dept: 'Suporte', status: 'online' },
    { name: 'João Silva', email: 'joao@fuctura.com.br', role: 'Atendente', dept: 'Vendas', status: 'busy' },
    { name: 'Clara Lima', email: 'clara@fuctura.com.br', role: 'Atendente', dept: 'Financeiro', status: 'offline' }
  ],
  depts: [
    { name: 'Suporte', desc: 'Dúvidas técnicas e acesso a plataforma', rule: 'Mensagem de Ausência', count: 1 },
    { name: 'Vendas', desc: 'Matrículas, orçamentos e cursos', rule: 'Direcionar para fila Geral', count: 1 },
    { name: 'Financeiro', desc: 'Boletos, pagamentos e notas fiscais', rule: 'Criar Ticket Off-line', count: 1 }
  ],
  
  // Catalog products
  products: [
    { id: 1, name: 'Curso Full Stack Java', desc: 'Formação completa em front-end com Angular e back-end em Java.', price: 'R$ 1.299,00' },
    { id: 2, name: 'Curso de UX/UI Design', desc: 'Aprenda Figma, prototipagem, testes de usabilidade e interfaces modernas.', price: 'R$ 980,00' },
    { id: 3, name: 'Curso de Inteligência Artificial', desc: 'Integre LLMs e crie automações inteligentes com Python e APIs.', price: 'R$ 1.500,00' }
  ],
  
  // Scheduled campaigns
  scheduledMessages: [
    { when: '10/06/2026 14:00', contact: 'Pedro Silva (+55 81 98877-6655)', channel: 'WhatsApp', template: 'reengajamento_leads', creator: 'Maria Souza' },
    { when: '12/06/2026 09:30', contact: 'Renata Costa (+55 81 99911-2233)', channel: 'Instagram', template: 'oferta_matricula', creator: 'Nivaldo G Neto' }
  ],
  
  // Internal team chat selected operator and messages
  selectedOperatorId: 1,
  internalChats: {
    1: [ // Maria Souza
      { sender: 'other', text: 'Nivaldo, o cliente Pedro Silva precisa que mande a ementa de Java.', time: 'Ontem' },
      { sender: 'me', text: 'Vou enviar agora mesmo pela central de atendimentos.', time: 'Ontem' }
    ],
    2: [ // João Silva
      { sender: 'other', text: 'Consegui fechar mais uma matrícula no Pix!', time: '10:45' }
    ],
    3: [ // Clara Lima
      { sender: 'other', text: 'Estarei ausente na parte da tarde.', time: '08:00' }
    ]
  }
};

// Toggle Password Visibility
function togglePasswordVisibility() {
  const pwdInput = document.getElementById('loginPassword');
  const eyeIcon = document.getElementById('passwordEye');
  
  if (pwdInput.type === 'password') {
    pwdInput.type = 'text';
    eyeIcon.classList.remove('fa-eye');
    eyeIcon.classList.add('fa-eye-slash');
  } else {
    pwdInput.type = 'password';
    eyeIcon.classList.remove('fa-eye-slash');
    eyeIcon.classList.add('fa-eye');
  }
}

// Login Transition
function handleLogin() {
  const loginWrapper = document.getElementById('loginWrapper');
  const appWrapper = document.getElementById('appWrapper');
  
  loginWrapper.classList.add('hidden');
  
  setTimeout(() => {
    appWrapper.classList.add('visible');
    // Initialize child views
    if (typeof initDashboard === 'function') initDashboard();
    if (typeof initChatView === 'function') initChatView();
    if (typeof initFlowBuilder === 'function') initFlowBuilder();
    if (typeof renderAgentsList === 'function') renderAgentsList();
    if (typeof renderDeptsList === 'function') renderDeptsList();
    if (typeof renderCatalogGrid === 'function') renderCatalogGrid();
    if (typeof initCampaignsPage === 'function') initCampaignsPage();
  }, 300);
}

// Logout Transition
function handleLogout() {
  const loginWrapper = document.getElementById('loginWrapper');
  const appWrapper = document.getElementById('appWrapper');
  
  appWrapper.classList.remove('visible');
  
  setTimeout(() => {
    loginWrapper.classList.remove('hidden');
  }, 300);
}

// View Routing Switcher
function switchView(viewId, sidebarEl) {
  state.activeView = viewId;
  
  // Update sidebar active classes (including submenus)
  const links = document.querySelectorAll('.sidebar-link, .submenu-link');
  links.forEach(l => l.classList.remove('active'));
  
  if (sidebarEl) {
    sidebarEl.classList.add('active');
  } else {
    // If switched programmatically (e.g. from an action)
    const targetLink = document.querySelector(`[data-target="${viewId}"]`);
    if (targetLink) targetLink.classList.add('active');
  }
  
  // Show / Hide Page Containers
  const pages = document.querySelectorAll('.page-container');
  pages.forEach(p => p.classList.remove('active'));
  
  const targetPage = document.getElementById(viewId);
  if (targetPage) {
    targetPage.classList.add('active');
  }
  
  // Perform specific page refresh/initialization
  if (viewId === 'pagePainel' && typeof updateDashboardChart === 'function') {
    updateDashboardChart();
  }
  
  if (viewId === 'pageShopCatalog') {
    renderCatalogGrid();
  }
  
  if (viewId === 'pageConversasAtendimentos') {
    if (typeof initChatView === 'function') initChatView();
  }
  
  if (viewId === 'pageConversasScheduled') {
    renderScheduledMessages();
  }
  
  if (viewId === 'pageConversasInternalChat') {
    renderInternalTeamList();
  }
  
  if (viewId === 'pageCampanhas') {
    if (typeof initCampaignsPage === 'function') initCampaignsPage();
  }
  
  if (viewId === 'pageFluxos') {
    if (typeof initFlowBuilder === 'function') initFlowBuilder();
  }
}

// Sidebar submenus accordion behavior
function toggleSubmenu(menuId, sidebarEl) {
  if (state.sidebarCollapsed) {
    // Expand sidebar first if collapsed
    toggleSidebarCollapse();
  }

  const submenu = document.getElementById(menuId);
  const arrow = sidebarEl.querySelector('.sidebar-arrow');
  const isOpen = submenu.classList.contains('open');

  // Close all other submenus (accordion style)
  document.querySelectorAll('.submenu-list').forEach(s => {
    s.classList.remove('open');
    s.style.maxHeight = null;
    s.parentElement.classList.remove('active');
    const ar = s.parentElement.querySelector('.sidebar-arrow');
    if (ar) ar.style.transform = 'rotate(0deg)';
  });

  if (!isOpen) {
    submenu.classList.add('open');
    submenu.style.maxHeight = submenu.scrollHeight + 'px';
    sidebarEl.classList.add('active');
    if (arrow) arrow.style.transform = 'rotate(180deg)';
  }
}

// Collapsing Sidebar
function toggleSidebarCollapse() {
  const sidebar = document.getElementById('sidebar');
  const collapseIcon = document.getElementById('collapseIcon');
  
  sidebar.classList.toggle('collapsed');
  state.sidebarCollapsed = sidebar.classList.contains('collapsed');
  
  if (state.sidebarCollapsed) {
    collapseIcon.className = 'fas fa-chevron-right';
    
    // Close all open submenus when collapsing sidebar
    document.querySelectorAll('.submenu-list').forEach(s => {
      s.classList.remove('open');
      s.style.maxHeight = null;
      const ar = s.parentElement.querySelector('.sidebar-arrow');
      if (ar) ar.style.transform = 'rotate(0deg)';
    });
  } else {
    collapseIcon.className = 'fas fa-chevron-left';
  }
}

// Dark/Light Theme Switching
function toggleTheme() {
  const root = document.documentElement;
  const isDark = document.getElementById('themeSwitch').checked;
  
  if (isDark) {
    root.setAttribute('data-theme', 'dark');
    state.theme = 'dark';
  } else {
    root.setAttribute('data-theme', 'light');
    state.theme = 'light';
  }
  
  // Re-draw chart on theme change to match grid color
  if (state.activeView === 'pagePainel' && typeof initDashboardChart === 'function') {
    initDashboardChart();
  }
}

// Modals Handling
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

// Close Modals
function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

/* Modal Submit Actions */
function submitAddAgent() {
  const name = document.getElementById('agentName').value;
  const email = document.getElementById('agentEmail').value;
  const role = document.getElementById('agentRole').value;
  const dept = document.getElementById('agentDept').value;
  
  state.agents.push({
    name,
    email,
    role,
    dept,
    status: 'online'
  });
  
  // Refresh table
  renderAgentsList();
  
  // Reset form and close
  document.getElementById('addAgentForm').reset();
  closeModal('addAgentModal');
}

function renderAgentsList() {
  const tbody = document.getElementById('agentsTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  state.agents.forEach((agent, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="agent-badge">
          <div class="profile-avatar" style="width:28px; height:28px; font-size:11px;">
            ${agent.name.split(' ').map(n => n[0]).join('').substring(0,2)}
          </div>
          <span>${agent.name}</span>
        </div>
      </td>
      <td>${agent.email}</td>
      <td>${agent.role}</td>
      <td>${agent.dept}</td>
      <td><span class="agent-status ${agent.status}">${agent.status === 'online' ? 'Online' : agent.status === 'busy' ? 'Ocupado' : 'Offline'}</span></td>
      <td>
        <button class="btn-filter-outline" style="padding:6px 10px; border-color:var(--border); color:var(--text-main);" onclick="deleteAgent(${index})">
          <i class="fas fa-trash-alt" style="color:var(--danger);"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteAgent(index) {
  state.agents.splice(index, 1);
  renderAgentsList();
}

function submitAddDept() {
  const name = document.getElementById('deptName').value;
  const desc = document.getElementById('deptDesc').value;
  const rule = document.getElementById('deptTrans').value;
  
  state.depts.push({
    name,
    desc,
    rule,
    count: 0
  });
  
  renderDeptsList();
  
  document.getElementById('addDeptForm').reset();
  closeModal('addDeptModal');
}

function renderDeptsList() {
  const tbody = document.getElementById('deptsTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  state.depts.forEach((dept, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${dept.name}</strong></td>
      <td>${dept.desc}</td>
      <td>${dept.rule}</td>
      <td>${dept.count}</td>
      <td>
        <button class="btn-filter-outline" style="padding:6px 10px; border-color:var(--border); color:var(--text-main);" onclick="deleteDept(${index})">
          <i class="fas fa-trash-alt" style="color:var(--danger);"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteDept(index) {
  state.depts.splice(index, 1);
  renderDeptsList();
}

// Add Product Submit
function submitAddProduct() {
  const name = document.getElementById('prodName').value.trim();
  const desc = document.getElementById('prodDesc').value.trim();
  let price = document.getElementById('prodPrice').value.trim();
  
  if (!name || !desc || !price) {
    alert('Preencha todos os campos!');
    return;
  }
  
  if (!price.startsWith('R$')) {
    price = 'R$ ' + price;
  }
  
  const id = state.products.length + 1;
  state.products.push({ id, name, desc, price });
  
  renderCatalogGrid();
  document.getElementById('addProductForm').reset();
  closeModal('addProductModal');
}

/* ---------------------------------------------------- */
/* SHOP: CATÁLOGO LOGIC                                 */
/* ---------------------------------------------------- */
function renderCatalogGrid() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  state.products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-img-placeholder">
        <i class="fas fa-graduation-cap"></i>
      </div>
      <div class="product-info">
        <span class="product-name">${p.name}</span>
        <span class="product-desc">${p.desc}</span>
        <span class="product-price">${p.price}</span>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* ---------------------------------------------------- */
/* CONVERSAS: MENSAGENS AGENDADAS LOGIC                 */
/* ---------------------------------------------------- */
function renderScheduledMessages() {
  const tbody = document.getElementById('scheduledTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  if (state.scheduledMessages.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:24px;">Nenhum agendamento ativo.</td></tr>';
    return;
  }
  
  state.scheduledMessages.forEach((msg, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${msg.when}</strong></td>
      <td>${msg.contact}</td>
      <td>${msg.channel}</td>
      <td><code>${msg.template}</code></td>
      <td>${msg.creator}</td>
      <td>
        <button class="btn-filter-outline" style="padding:6px 10px; border-color:var(--border);" onclick="cancelScheduledMessage(${idx})">
          <i class="fas fa-times-circle" style="color:var(--danger);"></i> Cancelar
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function cancelScheduledMessage(idx) {
  state.scheduledMessages.splice(idx, 1);
  renderScheduledMessages();
}

/* ---------------------------------------------------- */
/* CONVERSAS: CHAT INTERNO LOGIC                        */
/* ---------------------------------------------------- */
function renderInternalTeamList() {
  const list = document.getElementById('internalTeamList');
  if (!list) return;
  list.innerHTML = '';
  
  // Filter out self
  const teammates = state.agents.filter(a => a.name !== state.user.name);
  
  teammates.forEach((agent, index) => {
    const operatorId = index + 1;
    const isActive = operatorId === state.selectedOperatorId;
    const item = document.createElement('div');
    item.className = `internal-chat-member-item ${isActive ? 'active' : ''}`;
    item.onclick = () => selectInternalOperator(operatorId);
    
    const initials = agent.name.split(' ').map(n => n[0]).join('').substring(0, 2);
    
    item.innerHTML = `
      <div class="profile-avatar-container">
        <div class="profile-avatar" style="width:36px; height:36px; font-size:12px;">${initials}</div>
        <div class="status-dot" style="border-color:var(--bg-card); background:${agent.status === 'online' ? 'var(--success)' : agent.status === 'busy' ? 'var(--warning)' : '#64748b'}"></div>
      </div>
      <div>
        <h4 style="font-size:13px; font-weight:600; color:var(--text-main);">${agent.name}</h4>
        <p style="font-size:11px; color:var(--text-muted);">${agent.role}</p>
      </div>
    `;
    list.appendChild(item);
  });
  
  renderInternalChatMessages();
}

function selectInternalOperator(opId) {
  state.selectedOperatorId = opId;
  renderInternalTeamList();
}

function renderInternalChatMessages() {
  const headerName = document.getElementById('internalChatName');
  const headerStatus = document.getElementById('internalChatStatus');
  const headerAvatar = document.getElementById('internalChatAvatar');
  const msgArea = document.getElementById('internalChatMessages');
  
  // Find matching agent
  const teammates = state.agents.filter(a => a.name !== state.user.name);
  const selectedAgent = teammates[state.selectedOperatorId - 1];
  
  if (!selectedAgent) {
    headerName.textContent = 'Selecione um colega';
    headerStatus.textContent = 'Offline';
    headerAvatar.textContent = '?';
    msgArea.innerHTML = '<div class="message-date-separator">Selecione um atendente para iniciar o chat interno</div>';
    return;
  }
  
  headerName.textContent = selectedAgent.name;
  headerStatus.innerHTML = `<span class="status-indicator" style="background:${selectedAgent.status === 'online' ? 'var(--success)' : selectedAgent.status === 'busy' ? 'var(--warning)' : '#cbd5e1'}"></span> ${selectedAgent.status === 'online' ? 'Online' : selectedAgent.status === 'busy' ? 'Ocupado' : 'Offline'}`;
  headerAvatar.textContent = selectedAgent.name.split(' ').map(n => n[0]).join('').substring(0, 2);
  
  // Load messages
  msgArea.innerHTML = '';
  const messages = state.internalChats[state.selectedOperatorId] || [];
  
  if (messages.length === 0) {
    msgArea.innerHTML = '<div class="message-date-separator">Início do chat interno de equipe</div>';
    return;
  }
  
  messages.forEach(msg => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${msg.sender === 'me' ? 'outgoing' : 'incoming'}`;
    msgDiv.innerHTML = `
      <div class="message-bubble">
        <span>${msg.text}</span>
        <div class="message-meta">${msg.time}</div>
      </div>
    `;
    msgArea.appendChild(msgDiv);
  });
  
  msgArea.scrollTop = msgArea.scrollHeight;
}

function sendInternalMessage() {
  const input = document.getElementById('internalChatInput');
  const text = input.value.trim();
  if (!text) return;
  
  if (!state.internalChats[state.selectedOperatorId]) {
    state.internalChats[state.selectedOperatorId] = [];
  }
  
  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  
  state.internalChats[state.selectedOperatorId].push({
    sender: 'me',
    text: text,
    time: timeStr
  });
  
  input.value = '';
  renderInternalChatMessages();
  
  // Simulate reply from teammate
  setTimeout(() => {
    const replies = [
      'Entendido, vou dar uma olhada nisso agora.',
      'Perfeito! Obrigado pelo aviso.',
      'Certo, qualquer dúvida te chamo aqui.',
      'Beleza, Nivaldo!'
    ];
    const replyText = replies[Math.floor(Math.random() * replies.length)];
    
    state.internalChats[state.selectedOperatorId].push({
      sender: 'other',
      text: replyText,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    });
    
    renderInternalChatMessages();
  }, 1500);
}


/* ---------------------------------------------------- */
/* FLOATING CHAT WIDGET CONTROL                         */
/* ---------------------------------------------------- */
function toggleFloatingWidget() {
  const widget = document.getElementById('floatingChatWidget');
  const icon = document.getElementById('floatingChatIcon');
  
  if (widget.style.display === 'none' || !widget.style.display) {
    widget.style.display = 'flex';
    icon.className = 'fas fa-times';
  } else {
    widget.style.display = 'none';
    icon.className = 'fas fa-comment-dots';
  }
}

function sendFloatingWidgetMessage() {
  const input = document.getElementById('floatingWidgetInput');
  const text = input.value.trim();
  if (!text) return;
  
  const body = document.getElementById('floatingWidgetBody');
  
  // Add client message
  const clientMsg = document.createElement('div');
  clientMsg.className = 'webchat-preview-message';
  clientMsg.style.background = 'var(--primary)';
  clientMsg.style.color = 'white';
  clientMsg.style.alignSelf = 'flex-end';
  clientMsg.style.boxShadow = 'var(--shadow-sm)';
  clientMsg.innerHTML = `<span>${text}</span>`;
  body.appendChild(clientMsg);
  
  input.value = '';
  body.scrollTop = body.scrollHeight;
  
  // Simulate Bot Thinking
  setTimeout(() => {
    const botMsg = document.createElement('div');
    botMsg.className = 'webchat-preview-message bot';
    
    let botResponse = 'Entendi! Para prosseguir, por favor, me informe o seu e-mail para que possamos enviar os detalhes.';
    
    if (text === '1') {
      botResponse = 'Nossos cursos abrangem Desenvolvimento Web, Design UX/UI, Marketing Digital e Automação com IA. Gostaria de receber a grade curricular?';
    } else if (text === '2') {
      botResponse = 'Perfeito! Estou transferindo você para a nossa fila de atendimento humano na aba de Conversas -> Atendimentos. Aguarde um instante!';
      // Add simulated user into 'waiting' queue!
      simulateClientArrival();
    } else if (text === '3') {
      botResponse = 'Para suporte técnico, relate seu problema ou envie capturas de tela. Nossa equipe de analistas responderá o mais rápido possível.';
    }
    
    botMsg.innerHTML = `<span>${botResponse}</span>`;
    body.appendChild(botMsg);
    body.scrollTop = body.scrollHeight;
  }, 1000);
}

// Simulates a new customer entering the queue from the Webchat widget
function simulateClientArrival() {
  const name = 'Webchat Lead #' + Math.floor(Math.random() * 900 + 100);
  const newChat = {
    id: Date.now(),
    name: name,
    phone: 'Via Webchat widget',
    email: 'anonimo@site.com.br',
    created: new Date().toLocaleDateString('pt-BR'),
    channel: 'webchat',
    unread: 1,
    status: 'queue',
    lastMessage: 'Cliente clicou em Falar com Atendente no Widget.',
    lastTime: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    tags: ['Lead', 'Widget'],
    notes: 'Cliente vindo do chat flutuante.',
    messages: [
      { sender: 'client', text: 'Quero falar com um atendente humano', time: '10:20' },
      { sender: 'bot', text: 'Ok, estou te transferindo...', time: '10:20' }
    ]
  };
  
  state.chats.unshift(newChat);
  
  // Play Notification Sound
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  } catch (e) {
    console.log('Audio Context not allowed yet');
  }
  
  // Refresh Chat lists
  if (typeof initChatView === 'function') initChatView();
  
  // Increment Metrics
  updateDashboardMetrics();
}

/* Config Page Color Updates */
function updateWidgetColorPreview(val) {
  document.getElementById('settingsWidgetColor').value = val;
  document.getElementById('settingsWidgetColorText').value = val;
  document.getElementById('widgetPreviewHeader').style.background = val;
  document.getElementById('floatingWidgetHeader').style.background = val;
  document.getElementById('floatingChatLauncher').style.background = val;
}

function updateWidgetNamePreview(val) {
  document.getElementById('widgetPreviewName').textContent = val;
  document.getElementById('floatingWidgetName').textContent = val;
}

function updateWidgetMsgPreview(val) {
  document.getElementById('widgetPreviewMsg').textContent = val;
  document.getElementById('floatingWidgetMsg').innerHTML = val.replace(/\n/g, '<br>');
}

function saveWidgetConfig() {
  alert('Configuração do Webchat salva com sucesso!');
}
