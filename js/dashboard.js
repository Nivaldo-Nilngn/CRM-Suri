/* 
   Ouro Portal Clone - Dashboard Analytics
   Manages Chart.js rendering, KPIs update, and tab switching inside Dashboard view.
*/

let contactsChart = null;

// Initialize Dashboard Metrics & Charts
function initDashboard() {
  updateDashboardMetrics();
  initDashboardChart();
}

// Update Metric Numbers from App State
function updateDashboardMetrics() {
  const filterCanal = document.getElementById('filterCanal').value;
  
  // Filter chats by canal if needed
  let filteredChats = state.chats;
  if (filterCanal !== 'todos') {
    filteredChats = state.chats.filter(c => c.channel === filterCanal);
  }
  
  // Calculate counts
  const contatosCount = filteredChats.length;
  const activeCount = filteredChats.filter(c => c.status === 'active').length;
  const waitingCount = filteredChats.filter(c => c.status === 'queue').length;
  
  // Update elements
  document.getElementById('metricContatos').textContent = contatosCount;
  document.getElementById('metricAtivas').textContent = activeCount;
  
  // Marketing / Utilidade / Autenticação (simulated numbers based on canal)
  if (filterCanal === 'todos') {
    document.getElementById('metricMarketing').textContent = '2';
    document.getElementById('metricUtilidade').textContent = '1';
    document.getElementById('metricAutenticacao').textContent = '0';
  } else if (filterCanal === 'whatsapp') {
    document.getElementById('metricMarketing').textContent = '1';
    document.getElementById('metricUtilidade').textContent = '1';
    document.getElementById('metricAutenticacao').textContent = '0';
  } else {
    document.getElementById('metricMarketing').textContent = '0';
    document.getElementById('metricUtilidade').textContent = '0';
    document.getElementById('metricAutenticacao').textContent = '0';
  }
}

// Switch Dashboard sub-tabs (Conversas, Atendimentos, Marketing)
function switchDashboardTab(tabName) {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(t => t.classList.remove('active'));
  
  const activeTab = document.getElementById(`tab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
  if (activeTab) activeTab.classList.add('active');
  
  // Swap chart data and metrics based on tab
  if (contactsChart) {
    if (tabName === 'conversas') {
      contactsChart.data.datasets[0].label = 'Contatos Recebidos';
      contactsChart.data.datasets[0].data = [0, 0, 0, 0, 0, 2, 1];
      contactsChart.data.datasets[0].borderColor = '#4a54f1';
      contactsChart.data.datasets[0].backgroundColor = createGradient('#4a54f1');
    } else if (tabName === 'atendimentos') {
      contactsChart.data.datasets[0].label = 'Tempo Médio de Espera (min)';
      contactsChart.data.datasets[0].data = [0, 0, 0, 5, 2, 8, 4];
      contactsChart.data.datasets[0].borderColor = '#10b981';
      contactsChart.data.datasets[0].backgroundColor = createGradient('#10b981');
    } else if (tabName === 'marketing') {
      contactsChart.data.datasets[0].label = 'Cliques em Campanhas';
      contactsChart.data.datasets[0].data = [12, 15, 8, 22, 19, 35, 28];
      contactsChart.data.datasets[0].borderColor = '#f59e0b';
      contactsChart.data.datasets[0].backgroundColor = createGradient('#f59e0b');
    }
    contactsChart.update();
  }
}

// Create gradient for chart background fill
function createGradient(color) {
  const ctx = document.getElementById('contactsChart').getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, color + '44'); // Added transparency (HEX + opacity)
  gradient.addColorStop(1, color + '00');
  return gradient;
}

// Setup Chart.js Configuration
function initDashboardChart() {
  const ctx = document.getElementById('contactsChart').getContext('2d');
  
  // Destroy old instance if exists
  if (contactsChart) {
    contactsChart.destroy();
  }
  
  const isDark = state.theme === 'dark';
  const gridColor = isDark ? '#272f44' : '#e2e8f0';
  const textColor = isDark ? '#94a3b8' : '#727e9b';
  
  const config = {
    type: 'line',
    data: {
      labels: ['29/05/2026', '30/05/2026', '31/05/2026', '01/06/2026', '02/06/2026', '03/06/2026', '04/06/2026'],
      datasets: [{
        label: 'Contatos por dia',
        data: [0, 0, 0, 0, 0, 2, 1.2],
        borderColor: '#4a54f1',
        borderWidth: 2,
        pointBackgroundColor: '#4a54f1',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4, // Curved lines
        fill: true,
        backgroundColor: createGradient('#4a54f1')
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false // Matches target dashboard
        },
        tooltip: {
          backgroundColor: isDark ? '#1e293b' : '#ffffff',
          titleColor: isDark ? '#f1f5f9' : '#2b3658',
          bodyColor: isDark ? '#f1f5f9' : '#2b3658',
          borderColor: gridColor,
          borderWidth: 1,
          padding: 10,
          boxPadding: 4,
          usePointStyle: true
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: textColor,
            font: {
              family: 'Plus Jakarta Sans',
              size: 11
            }
          }
        },
        y: {
          grid: {
            color: gridColor
          },
          min: 0,
          max: 2,
          ticks: {
            stepSize: 0.5,
            color: textColor,
            font: {
              family: 'Plus Jakarta Sans',
              size: 11
            }
          }
        }
      }
    }
  };
  
  contactsChart = new Chart(ctx, config);
}

// Triggered when clicking "Atualizar" button
function updateDashboardChart() {
  updateDashboardMetrics();
  if (contactsChart) {
    // Add minor variation to feel dynamic
    const data = contactsChart.data.datasets[0].data;
    const lastIdx = data.length - 1;
    data[lastIdx] = +(data[lastIdx] + (Math.random() * 0.4 - 0.2)).toFixed(1);
    if (data[lastIdx] < 0) data[lastIdx] = 0;
    contactsChart.update();
  }
}
