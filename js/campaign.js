/* 
   Ouro Portal Clone - Campaign Controller
   Manages campaigns table rendering, new campaign form, templates preview, and filtering modal.
*/

// Initialize campaigns database in state if not present
if (!state.campaigns) {
  state.campaigns = [
    {
      name: 'Campanha Promocional Junho',
      status: 'Concluída',
      creator: 'Nivaldo G Neto',
      date: '03/06/2026',
      contacts: 150,
      sent: 150,
      delivered: 148,
      read: 120,
      answered: 15,
      errors: 2,
      processingFailures: 0
    },
    {
      name: 'Lembrete Pré-matrícula',
      status: 'Processando',
      creator: 'Maria Souza',
      date: '04/06/2026',
      contacts: 50,
      sent: 40,
      delivered: 38,
      read: 20,
      answered: 2,
      errors: 0,
      processingFailures: 0
    }
  ];
}

function initCampaignsPage() {
  renderCampaignsList(state.campaigns);
}

// Render campaign records in table
function renderCampaignsList(campaignsArray) {
  const tbody = document.getElementById('campaignsTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  if (campaignsArray.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:24px;">Nenhuma campanha encontrada.</td></tr>';
    return;
  }
  
  campaignsArray.forEach((c) => {
    const tr = document.createElement('tr');
    
    // Status color badge
    let statusClass = 'online'; // green
    if (c.status === 'Processando') statusClass = 'busy'; // yellow/red-ish
    if (c.status === 'Pausada') statusClass = 'offline'; // slate
    
    tr.innerHTML = `
      <td><strong>${c.name}</strong></td>
      <td><span class="agent-status ${statusClass}">${c.status}</span></td>
      <td>${c.creator}</td>
      <td>${c.date}</td>
      <td>${c.contacts}</td>
      <td>${c.sent}</td>
      <td>${c.delivered}</td>
      <td>${c.read}</td>
      <td>${c.answered}</td>
      <td>${c.errors}</td>
      <td>${c.processingFailures}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Show Campaign Creation Form
function showNewCampaignForm() {
  document.getElementById('campaignListView').style.display = 'none';
  document.getElementById('campaignNewView').style.display = 'block';
}

// Hide Campaign Creation Form
function hideNewCampaignForm() {
  document.getElementById('campaignNewView').style.display = 'none';
  document.getElementById('campaignListView').style.display = 'block';
  document.getElementById('newCampaignForm').reset();
  document.getElementById('csvLabel').textContent = 'Enviar arquivo';
  document.getElementById('campaignTemplatePreview').innerHTML = 'Selecione um modelo acima para ver a pré-visualização.';
  document.getElementById('campaignTemplateButtons').innerHTML = '';
}

// Toggle Expiration input enabled/disabled
function toggleExpirationInput() {
  const checkbox = document.getElementById('campaignNoExpire');
  const input = document.getElementById('campaignExpireInput');
  input.disabled = checkbox.checked;
  if (checkbox.checked) input.value = '';
}

// File Upload Mock
function handleCSVUpload(input) {
  if (input.files && input.files[0]) {
    document.getElementById('csvLabel').textContent = input.files[0].name;
  }
}

// Template Preview Mock
function updateCampaignTemplatePreview() {
  const template = document.getElementById('campaignTemplateSelect').value;
  const preview = document.getElementById('campaignTemplatePreview');
  const buttonsDiv = document.getElementById('campaignTemplateButtons');
  
  preview.innerHTML = '';
  buttonsDiv.innerHTML = '';
  
  if (template === 'welcome_june') {
    preview.innerHTML = `<strong>Boas vindas Junho (welcome_june)</strong><br><br>Olá {{Nome}}!<br><br>Estamos iniciando as novas turmas deste mês na Fuctura. Garanta sua vaga com condições especiais clicando no link abaixo.`;
    buttonsDiv.innerHTML = `<button type="button" class="btn-filter-primary" style="font-size:12px; width:100%; border-radius:4px;"><i class="fas fa-external-link-alt" style="margin-right:6px;"></i> Quero me matricular</button>`;
  } else if (template === 'promotion_ti') {
    preview.innerHTML = `<strong>Promoção cursos TI (promotion_ti)</strong><br><br>Olá {{Nome}}!<br><br>Hoje é o último dia para garantir 20% de desconto na formação Full Stack ou UX/UI Design. Clique abaixo para resgatar.`;
    buttonsDiv.innerHTML = `<button type="button" class="btn-filter-primary" style="font-size:12px; width:100%; border-radius:4px;"><i class="fas fa-external-link-alt" style="margin-right:6px;"></i> Resgatar Desconto</button>`;
  } else {
    preview.innerHTML = 'Selecione um modelo acima para ver a pré-visualização.';
  }
}

// Save New Campaign and Add to Table
function saveNewCampaign() {
  const name = document.getElementById('campaignNameInput').value.trim();
  const channel = document.getElementById('campaignChannelSelect').value;
  
  if (!name) {
    alert('Por favor, informe o nome da campanha.');
    return;
  }
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR');
  
  // Create mock record
  const newCamp = {
    name: name,
    status: 'Processando',
    creator: state.user.name,
    date: dateStr,
    contacts: 100,
    sent: 0,
    delivered: 0,
    read: 0,
    answered: 0,
    errors: 0,
    processingFailures: 0
  };
  
  state.campaigns.unshift(newCamp);
  
  // Return to list and alert
  hideNewCampaignForm();
  renderCampaignsList(state.campaigns);
  alert('Campanha criada com sucesso e adicionada à fila de processamento!');
}

// Apply Filters Modal
function applyCampaignFilters() {
  const nameQuery = document.getElementById('filterCampaignName').value.toLowerCase();
  const statusFilter = document.getElementById('filterCampaignStatus').value;
  const creatorFilter = document.getElementById('filterCampaignCreator').value;
  
  const filtered = state.campaigns.filter(c => {
    const matchesName = c.name.toLowerCase().includes(nameQuery);
    const matchesStatus = statusFilter === 'todos' || c.status === statusFilter;
    const matchesCreator = creatorFilter === 'todos' || c.creator === creatorFilter;
    return matchesName && matchesStatus && matchesCreator;
  });
  
  renderCampaignsList(filtered);
  closeModal('campaignFilterModal');
}

// Reset filter and refresh list
function refreshCampaignsList() {
  document.getElementById('filterCampaignName').value = '';
  document.getElementById('filterCampaignStatus').value = 'todos';
  document.getElementById('filterCampaignCreator').value = 'todos';
  renderCampaignsList(state.campaigns);
}
