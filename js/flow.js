/* 
   Ouro Portal Clone - Flow Builder
   Implements a draggable, editable visual flowchart for chatbot conversations.
   Features dynamic SVG connection curves drawn between node ports.
*/

// Initial Flow Nodes data
let flowNodes = [
  {
    id: 'node-1',
    type: 'start', // start, message, menu, human
    title: 'Boas-Vindas (Start)',
    text: 'Olá! Seja bem-vindo à Fuctura Tecnologia. Como posso te ajudar hoje?',
    x: 80,
    y: 120,
    target: 'node-2'
  },
  {
    id: 'node-2',
    type: 'menu',
    title: 'Menu de Opções',
    text: 'Escolha uma opção:',
    x: 360,
    y: 120,
    options: [
      { text: '1. Cursos de TI', target: 'node-3' },
      { text: '2. Suporte Humano', target: 'node-4' }
    ]
  },
  {
    id: 'node-3',
    type: 'message',
    title: 'Opção Cursos',
    text: 'Temos turmas abertas para: Programador Full Stack, Data Science e Design UX/UI.',
    x: 640,
    y: 40,
    target: ''
  },
  {
    id: 'node-4',
    type: 'human',
    title: 'Transbordo Humano',
    text: 'Redirecionando atendimento para a fila de espera dos atendentes.',
    x: 640,
    y: 280,
    target: ''
  }
];

let activeDragNode = null;
let dragOffset = { x: 0, y: 0 };

function initFlowBuilder() {
  renderFlowCanvas();
}

// Render nodes and setup SVG connector canvas
function renderFlowCanvas() {
  const canvas = document.getElementById('flowCanvas');
  if (!canvas) return;
  
  // Clear canvas except toolbar
  canvas.innerHTML = '';
  
  // Add SVG container for connections
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'flowSvg';
  svg.style.position = 'absolute';
  svg.style.top = '0';
  svg.style.left = '0';
  svg.style.width = '2000px';
  svg.style.height = '2000px';
  svg.style.pointerEvents = 'none';
  svg.style.zIndex = '1';
  canvas.appendChild(svg);
  
  // Render Nodes
  flowNodes.forEach(node => {
    const nodeEl = document.createElement('div');
    nodeEl.className = `flow-node ${node.type}-node`;
    nodeEl.id = node.id;
    nodeEl.style.left = `${node.x}px`;
    nodeEl.style.top = `${node.y}px`;
    
    // Drag events on node header
    nodeEl.addEventListener('mousedown', (e) => startDragNode(e, node));
    
    // Body HTML based on node type
    let bodyHTML = '';
    if (node.type === 'start' || node.type === 'message' || node.type === 'human') {
      bodyHTML = `
        <label>Texto da Mensagem</label>
        <textarea oninput="updateNodeText('${node.id}', this.value)">${node.text}</textarea>
        
        <label>Direcionar para</label>
        <select onchange="updateNodeTarget('${node.id}', this.value)">
          <option value="">Nenhum (Fim do fluxo)</option>
          ${flowNodes
            .filter(n => n.id !== node.id)
            .map(n => `<option value="${n.id}" ${node.target === n.id ? 'selected' : ''}>${n.title}</option>`)
            .join('')}
        </select>
      `;
    } else if (node.type === 'menu') {
      bodyHTML = `
        <label>Menu Cabeçalho</label>
        <input type="text" value="${node.text}" oninput="updateNodeText('${node.id}', this.value)" style="width:100%; border:1px solid var(--border); border-radius:4px; padding:6px; background:var(--bg-main); color:var(--text-main); font-size:11px; margin-bottom:8px;">
        
        <label>Opções de Menu</label>
        ${node.options.map((opt, idx) => `
          <div style="display:flex; flex-direction:column; gap:4px; margin-bottom:8px; border-bottom:1px dashed var(--border); padding-bottom:6px;">
            <input type="text" value="${opt.text}" oninput="updateMenuOptionText('${node.id}', ${idx}, this.value)" style="width:100%; border:1px solid var(--border); border-radius:4px; padding:4px; background:var(--bg-main); color:var(--text-main); font-size:10px;">
            <select onchange="updateMenuOptionTarget('${node.id}', ${idx}, this.value)" style="width:100%; border:1px solid var(--border); border-radius:4px; padding:4px; background:var(--bg-main); color:var(--text-main); font-size:10px;">
              <option value="">Fim do Fluxo</option>
              ${flowNodes
                .filter(n => n.id !== node.id)
                .map(n => `<option value="${n.id}" ${opt.target === n.id ? 'selected' : ''}>${n.title}</option>`)
                .join('')}
            </select>
          </div>
        `).join('')}
      `;
    }
    
    // Header icon based on type
    let iconClass = 'fa-play-circle';
    if (node.type === 'message') iconClass = 'fa-comment-alt';
    if (node.type === 'menu') iconClass = 'fa-list-ul';
    if (node.type === 'human') iconClass = 'fa-user-friends';
    
    nodeEl.innerHTML = `
      <div class="node-header">
        <span><i class="fas ${iconClass}" style="margin-right:8px;"></i>${node.title}</span>
        ${node.type !== 'start' ? `<i class="fas fa-trash-alt node-delete" onclick="deleteNode('${node.id}')"></i>` : ''}
      </div>
      <div class="node-body">
        ${bodyHTML}
      </div>
      <div class="node-ports">
        <div class="node-port">
          ${node.type !== 'start' ? '<span class="port-dot input"></span>' : ''}
          Entrada
        </div>
        <div class="node-port">
          Saída
          <span class="port-dot output"></span>
        </div>
      </div>
    `;
    
    canvas.appendChild(nodeEl);
  });
  
  // Draw connections
  setTimeout(drawConnections, 50);
}

// Node Edit Handlers
function updateNodeText(nodeId, text) {
  const node = flowNodes.find(n => n.id === nodeId);
  if (node) node.text = text;
}

function updateNodeTarget(nodeId, targetId) {
  const node = flowNodes.find(n => n.id === nodeId);
  if (node) {
    node.target = targetId;
    drawConnections();
  }
}

function updateMenuOptionText(nodeId, optionIndex, text) {
  const node = flowNodes.find(n => n.id === nodeId);
  if (node && node.options && node.options[optionIndex]) {
    node.options[optionIndex].text = text;
  }
}

function updateMenuOptionTarget(nodeId, optionIndex, targetId) {
  const node = flowNodes.find(n => n.id === nodeId);
  if (node && node.options && node.options[optionIndex]) {
    node.options[optionIndex].target = targetId;
    drawConnections();
  }
}

// Drag & Drop Nodes on Canvas
function startDragNode(e, node) {
  // Prevent drag when interacting with textareas/selects/buttons
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT' || e.target.classList.contains('node-delete')) {
    return;
  }
  
  activeDragNode = node;
  const nodeEl = document.getElementById(node.id);
  
  // Calculate offset relative to cursor
  const rect = nodeEl.getBoundingClientRect();
  const canvasRect = document.getElementById('flowCanvas').getBoundingClientRect();
  
  dragOffset.x = e.clientX - rect.left;
  dragOffset.y = e.clientY - rect.top;
  
  // Add global move and up events
  document.addEventListener('mousemove', dragNode);
  document.addEventListener('mouseup', stopDragNode);
}

function dragNode(e) {
  if (!activeDragNode) return;
  
  const canvas = document.getElementById('flowCanvas');
  const canvasRect = canvas.getBoundingClientRect();
  
  // Calculate relative coordinate inside canvas
  let x = e.clientX - canvasRect.left - dragOffset.x + canvas.scrollLeft;
  let y = e.clientY - canvasRect.top - dragOffset.y + canvas.scrollTop;
  
  // Boundaries
  if (x < 10) x = 10;
  if (y < 10) y = 10;
  
  activeDragNode.x = x;
  activeDragNode.y = y;
  
  const nodeEl = document.getElementById(activeDragNode.id);
  if (nodeEl) {
    nodeEl.style.left = `${x}px`;
    nodeEl.style.top = `${y}px`;
  }
  
  drawConnections();
}

function stopDragNode() {
  activeDragNode = null;
  document.removeEventListener('mousemove', dragNode);
  document.removeEventListener('mouseup', stopDragNode);
}

// Add New Node
function addNewNode(type) {
  const count = flowNodes.length + 1;
  let title = `Bloco Mensagem #${count}`;
  let text = 'Nova mensagem de resposta do bot...';
  
  if (type === 'menu') {
    title = `Menu #${count}`;
    text = 'Escolha uma das opções abaixo:';
  } else if (type === 'human') {
    title = `Transbordo #${count}`;
    text = 'Transferindo sua conversa para um atendente de plantão...';
  }
  
  const newNode = {
    id: `node-${Date.now()}`,
    type: type,
    title: title,
    text: text,
    x: 100 + (Math.random() * 80),
    y: 150 + (Math.random() * 80),
    target: ''
  };
  
  if (type === 'menu') {
    newNode.options = [
      { text: 'Opção A', target: '' },
      { text: 'Opção B', target: '' }
    ];
  }
  
  flowNodes.push(newNode);
  renderFlowCanvas();
}

// Delete Node
function deleteNode(nodeId) {
  flowNodes = flowNodes.filter(n => n.id !== nodeId);
  
  // Remove reference targets from other nodes
  flowNodes.forEach(n => {
    if (n.target === nodeId) n.target = '';
    if (n.options) {
      n.options.forEach(opt => {
        if (opt.target === nodeId) opt.target = '';
      });
    }
  });
  
  renderFlowCanvas();
}

// Drawing Bezier Curves
function drawConnections() {
  const svg = document.getElementById('flowSvg');
  if (!svg) return;
  
  // Clear old paths
  svg.innerHTML = '';
  
  flowNodes.forEach(node => {
    const fromNodeEl = document.getElementById(node.id);
    if (!fromNodeEl) return;
    
    // Find output port coordinate
    const fromPort = fromNodeEl.querySelector('.port-dot.output');
    if (!fromPort) return;
    
    const fromPos = getPortCoordinates(fromPort);
    
    // If simple node targets
    if (node.target) {
      const toNodeEl = document.getElementById(node.target);
      if (toNodeEl) {
        const toPort = toNodeEl.querySelector('.port-dot.input');
        if (toPort) {
          const toPos = getPortCoordinates(toPort);
          drawCurve(svg, fromPos.x, fromPos.y, toPos.x, toPos.y, '#4a54f1');
        }
      }
    }
    
    // If menu options targets
    if (node.type === 'menu' && node.options) {
      node.options.forEach(opt => {
        if (opt.target) {
          const toNodeEl = document.getElementById(opt.target);
          if (toNodeEl) {
            const toPort = toNodeEl.querySelector('.port-dot.input');
            if (toPort) {
              const toPos = getPortCoordinates(toPort);
              drawCurve(svg, fromPos.x, fromPos.y, toPos.x, toPos.y, '#f59e0b');
            }
          }
        }
      });
    }
  });
}

// Helper to get coordinates of port relative to canvas
function getPortCoordinates(portEl) {
  const canvas = document.getElementById('flowCanvas');
  const canvasRect = canvas.getBoundingClientRect();
  const portRect = portEl.getBoundingClientRect();
  
  return {
    x: portRect.left - canvasRect.left + (portRect.width / 2) + canvas.scrollLeft,
    y: portRect.top - canvasRect.top + (portRect.height / 2) + canvas.scrollTop
  };
}

// Create SVG path element and append
function drawCurve(svgEl, x1, y1, x2, y2, color) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  
  // Smooth Bezier Curve controls
  const dx = Math.abs(x2 - x1) * 0.5;
  const cx1 = x1 + dx;
  const cy1 = y1;
  const cx2 = x2 - dx;
  const cy2 = y2;
  
  path.setAttribute('d', `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`);
  path.setAttribute('stroke', color);
  path.setAttribute('stroke-width', '2.5');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke-dasharray', '4,4'); // Dashed lines for fancy appearance
  path.setAttribute('style', 'animation: dash 30s linear infinite;');
  
  svgEl.appendChild(path);
}

function saveFlowConfig() {
  alert('Configuração do fluxo salva com sucesso!');
}
