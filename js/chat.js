/* 
   Ouro Portal Clone - Chat Controller
   Manages chat queues (waiting, active, closed), message sending, typing simulation,
   agent takeover, client tags, and private notes.
*/

let selectedChatId = 1;
let currentInboxTab = 'queue'; // queue (Aguardando), active (Ativas), closed (Fechadas)

function initChatView() {
  renderChatsList();
  focusSelectedChat();
}

// Render contacts list based on tab & filter query
function renderChatsList() {
  const listContainer = document.getElementById('inboxList');
  if (!listContainer) return;
  listContainer.innerHTML = '';
  
  const query = document.getElementById('searchChatInput').value.toLowerCase();
  
  // Filter chats by tab status & search term
  const filtered = state.chats.filter(chat => {
    const matchesTab = chat.status === currentInboxTab;
    const matchesQuery = chat.name.toLowerCase().includes(query) || 
                         chat.lastMessage.toLowerCase().includes(query);
    return matchesTab && matchesQuery;
  });
  
  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">
        Nenhuma conversa nesta fila.
      </div>
    `;
    return;
  }
  
  filtered.forEach(chat => {
    const isActive = chat.id === selectedChatId;
    const item = document.createElement('div');
    item.className = `chat-item ${isActive ? 'active' : ''}`;
    item.onclick = () => selectChat(chat.id);
    
    // Choose channel icon
    let channelIcon = '<i class="fab fa-whatsapp"></i>';
    let badgeClass = 'whatsapp';
    if (chat.channel === 'instagram') {
      channelIcon = '<i class="fab fa-instagram"></i>';
      badgeClass = 'instagram';
    } else if (chat.channel === 'webchat') {
      channelIcon = '<i class="fas fa-desktop"></i>';
      badgeClass = 'webchat';
    }
    
    // Get initials for avatar
    const initials = chat.name.split(' ').map(n => n[0]).join('').substring(0, 2);
    
    item.innerHTML = `
      <div class="chat-item-avatar-wrapper">
        <div class="chat-item-avatar">${initials}</div>
        <div class="channel-badge ${badgeClass}">${channelIcon}</div>
      </div>
      <div class="chat-item-info">
        <div class="chat-item-name-time">
          <span class="chat-item-name">${chat.name}</span>
          <span class="chat-item-time">${chat.lastTime}</span>
        </div>
        <div class="chat-item-preview-badge">
          <span class="chat-item-preview">${chat.lastMessage}</span>
          ${chat.unread > 0 ? `<span class="chat-unread-count">${chat.unread}</span>` : ''}
        </div>
      </div>
    `;
    listContainer.appendChild(item);
  });
}

// Select a chat from the inbox list
function selectChat(chatId) {
  selectedChatId = chatId;
  
  // Clear unread
  const chat = state.chats.find(c => c.id === chatId);
  if (chat) {
    chat.unread = 0;
  }
  
  renderChatsList();
  focusSelectedChat();
}

// Switch Inbox queue tab
function switchInboxTab(tabName, el) {
  currentInboxTab = tabName;
  
  const tabs = document.querySelectorAll('.inbox-tab');
  tabs.forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  
  // Select first chat of new tab if any
  const tabChats = state.chats.filter(c => c.status === tabName);
  if (tabChats.length > 0) {
    selectedChatId = tabChats[0].id;
  } else {
    selectedChatId = null;
  }
  
  renderChatsList();
  focusSelectedChat();
}

// Filter chats list on typing search bar
function filterChatsList() {
  renderChatsList();
}

// Load active chat info into Chat Area and Sidebar
function focusSelectedChat() {
  const messagesContainer = document.getElementById('chatMessages');
  const chat = state.chats.find(c => c.id === selectedChatId);
  
  // Elements
  const activeChatAvatar = document.getElementById('activeChatAvatar');
  const activeChatName = document.getElementById('activeChatName');
  const activeChatStatus = document.getElementById('activeChatStatus');
  const btnTakeover = document.getElementById('btnTakeover');
  const sidebarAvatar = document.getElementById('sidebarAvatar');
  const sidebarName = document.getElementById('sidebarName');
  const sidebarChannel = document.getElementById('sidebarChannel');
  const sidebarPhone = document.getElementById('sidebarPhone');
  const sidebarEmail = document.getElementById('sidebarEmail');
  const sidebarCreated = document.getElementById('sidebarCreated');
  const sidebarTags = document.getElementById('sidebarTags');
  const sidebarNotes = document.getElementById('sidebarNotes');
  
  if (!chat) {
    // Empty state
    messagesContainer.innerHTML = `
      <div class="message-date-separator" style="align-self:center;">Selecione um cliente para iniciar</div>
    `;
    activeChatAvatar.textContent = '?';
    activeChatName.textContent = 'Selecione uma conversa';
    activeChatStatus.innerHTML = '<span class="status-indicator" style="background:#cbd5e1;"></span> Offline';
    btnTakeover.style.display = 'none';
    
    sidebarAvatar.textContent = '?';
    sidebarName.textContent = 'Nome do Cliente';
    sidebarChannel.textContent = 'Nenhum';
    sidebarPhone.textContent = '-';
    sidebarEmail.textContent = '-';
    sidebarCreated.textContent = '-';
    sidebarTags.innerHTML = '';
    sidebarNotes.value = '';
    return;
  }
  
  // Header details
  const initials = chat.name.split(' ').map(n => n[0]).join('').substring(0, 2);
  activeChatAvatar.textContent = initials;
  activeChatName.textContent = chat.name;
  
  let statusHTML = '<span class="status-indicator" style="background:var(--success);"></span> Ativo';
  if (chat.status === 'queue') {
    statusHTML = '<span class="status-indicator" style="background:var(--warning);"></span> Na Fila';
  } else if (chat.status === 'closed') {
    statusHTML = '<span class="status-indicator" style="background:#64748b;"></span> Encerrado';
  }
  activeChatStatus.innerHTML = statusHTML;
  
  // Show/Update Takeover button
  btnTakeover.style.display = 'flex';
  if (chat.status === 'active') {
    btnTakeover.innerHTML = '<i class="fas fa-check-circle"></i> Em Atendimento';
    btnTakeover.classList.add('active');
  } else if (chat.status === 'queue') {
    btnTakeover.innerHTML = '<i class="fas fa-user-check"></i> Assumir Atendimento';
    btnTakeover.classList.remove('active');
  } else {
    btnTakeover.innerHTML = '<i class="fas fa-lock"></i> Chat Encerrado';
    btnTakeover.classList.remove('active');
    btnTakeover.style.pointerEvents = 'none';
  }
  
  // Right sidebar details
  sidebarAvatar.textContent = initials;
  sidebarName.textContent = chat.name;
  sidebarChannel.textContent = chat.channel.charAt(0).toUpperCase() + chat.channel.slice(1);
  sidebarPhone.textContent = chat.phone;
  sidebarEmail.textContent = chat.email;
  sidebarCreated.textContent = chat.created;
  sidebarNotes.value = chat.notes || '';
  
  // Render tags
  renderClientTags(chat);
  
  // Render messages
  messagesContainer.innerHTML = '';
  chat.messages.forEach(msg => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${msg.sender === 'client' ? 'incoming' : 'outgoing'}`;
    
    // Status tick for outbound
    let ticks = '';
    if (msg.sender !== 'client') {
      ticks = '<i class="fas fa-check-double" style="margin-left:4px;"></i>';
    }
    
    msgDiv.innerHTML = `
      <div class="message-bubble">
        <span>${msg.text}</span>
        <div class="message-meta">${msg.time} ${ticks}</div>
      </div>
    `;
    messagesContainer.appendChild(msgDiv);
  });
  
  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Draw Tag Badges
function renderClientTags(chat) {
  const container = document.getElementById('sidebarTags');
  container.innerHTML = '';
  
  if (!chat.tags || chat.tags.length === 0) {
    container.innerHTML = '<span style="font-size:11px; color:var(--text-muted);">Sem tags associadas.</span>';
    return;
  }
  
  chat.tags.forEach((tag, idx) => {
    const badge = document.createElement('span');
    let colorClass = 'tag-info';
    if (tag.toLowerCase() === 'vendas' || tag.toLowerCase() === 'fechamento') colorClass = 'tag-success';
    if (tag.toLowerCase() === 'suporte') colorClass = 'tag-danger';
    if (tag.toLowerCase() === 'dúvida') colorClass = 'tag-warning';
    
    badge.className = `tag-badge ${colorClass}`;
    badge.innerHTML = `${tag} <i class="fas fa-times" onclick="removeClientTag(${chat.id}, ${idx})"></i>`;
    container.appendChild(badge);
  });
}

// Add New Tag
function addNewTag() {
  const input = document.getElementById('newTagInput');
  const val = input.value.trim();
  if (!val) return;
  
  const chat = state.chats.find(c => c.id === selectedChatId);
  if (chat) {
    if (!chat.tags) chat.tags = [];
    chat.tags.push(val);
    renderClientTags(chat);
    input.value = '';
  }
}

// Remove Tag
function removeClientTag(chatId, tagIndex) {
  const chat = state.chats.find(c => c.id === chatId);
  if (chat) {
    chat.tags.splice(tagIndex, 1);
    renderClientTags(chat);
  }
}

// Save Private Notes on blur
function saveInternalNotes() {
  const chat = state.chats.find(c => c.id === selectedChatId);
  if (chat) {
    chat.notes = document.getElementById('sidebarNotes').value;
  }
}

// Switch Chat Status from Waiting Queue to Human Active Agent
function toggleTakeover() {
  const chat = state.chats.find(c => c.id === selectedChatId);
  if (!chat || chat.status === 'closed') return;
  
  if (chat.status === 'queue') {
    chat.status = 'active';
    // Add system message
    const now = new Date();
    const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    chat.messages.push({
      sender: 'agent',
      text: `*Atendimento assumido por ${state.user.name} (${state.user.role}).*`,
      time: timeStr
    });
    chat.lastMessage = `Atendimento assumido por ${state.user.name}`;
    chat.lastTime = timeStr;
    
    // Refresh views
    currentInboxTab = 'active';
    const activeInboxTabBtn = document.querySelectorAll('.inbox-tab')[1];
    switchInboxTab('active', activeInboxTabBtn);
    updateDashboardMetrics();
  }
}

// Sending chat message from input
function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  
  const chat = state.chats.find(c => c.id === selectedChatId);
  if (!chat || chat.status === 'closed') return;
  
  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  
  // Auto Takeover if sending message to a queued chat
  if (chat.status === 'queue') {
    chat.status = 'active';
    chat.messages.push({
      sender: 'agent',
      text: `*Atendimento assumido por ${state.user.name} (${state.user.role}).*`,
      time: timeStr
    });
    
    // Switch filter tab to active to keep it in view
    currentInboxTab = 'active';
    const activeInboxTabBtn = document.querySelectorAll('.inbox-tab')[1];
    const tabs = document.querySelectorAll('.inbox-tab');
    tabs.forEach(t => t.classList.remove('active'));
    if (activeInboxTabBtn) activeInboxTabBtn.classList.add('active');
    updateDashboardMetrics();
  }
  
  const newMsg = {
    sender: 'agent',
    text: text,
    time: timeStr
  };
  
  chat.messages.push(newMsg);
  chat.lastMessage = text;
  chat.lastTime = timeStr;
  
  input.value = '';
  focusSelectedChat();
  renderChatsList();
  
  if (chat.status === 'active') {
    simulateClientAutoReply(chat);
  }
}

// Simulated Client Reply
function simulateClientAutoReply(chat) {
  const indicator = document.getElementById('typingIndicator');
  
  setTimeout(() => {
    // Show typing indicator
    indicator.style.display = 'block';
    const msgScroll = document.getElementById('chatMessages');
    msgScroll.scrollTop = msgScroll.scrollHeight;
    
    setTimeout(() => {
      // Hide typing
      indicator.style.display = 'none';
      
      const now = new Date();
      const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      
      let replyText = 'Ok, entendi. Obrigado pelas informações!';
      if (chat.messages[chat.messages.length - 1].text.toLowerCase().includes('desconto')) {
        replyText = 'Legal! E como faço para finalizar com esse valor?';
      } else if (chat.messages[chat.messages.length - 1].text.toLowerCase().includes('olá') || 
                 chat.messages[chat.messages.length - 1].text.toLowerCase().includes('bom dia')) {
        replyText = 'Bom dia! Gostaria de agendar uma visita para conhecer as instalações.';
      }
      
      chat.messages.push({
        sender: 'client',
        text: replyText,
        time: timeStr
      });
      chat.lastMessage = replyText;
      chat.lastTime = timeStr;
      
      focusSelectedChat();
      renderChatsList();
    }, 1500); // typing time
  }, 1000); // delay before typing starts
}
