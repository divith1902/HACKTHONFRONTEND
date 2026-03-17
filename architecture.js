// ========================================
// PhishGuard - System Architecture Dashboard
// Dynamic System Monitoring
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('System Architecture JS loaded');
    initSystemArchitecture();
});

function initSystemArchitecture() {
    // Load initial data
    fetchSystemData();
    
    // Auto refresh every 10 seconds
    setInterval(fetchSystemData, 10000);
}

// ========================================
// Fetch System Data
// ========================================
async function fetchSystemData() {
    console.log('Fetching system architecture data...');
    
    try {
        const response = await fetch('/api/system/architecture');
        if (!response.ok) throw new Error('Failed to fetch system data');
        
        const data = await response.json();
        console.log('System data received:', data);
        
        // Update all sections
        updateTopCards(data.components);
        updateGraph(data.graph);
        updateMetricsGrid(data.metrics);
        updateTable(data.table);
        
    } catch (error) {
        console.error('Error fetching system data:', error);
        showNotification('Failed to load system data', 'error');
    }
}

// ========================================
// Update Top Cards (5 Cards)
// ========================================
function updateTopCards(components) {
    const container = document.getElementById('topCardsContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    const defaultComponents = [
        { name: 'API', status: 'Active', icon: 'fa-cloud' },
        { name: 'ML Engine', status: 'Running', icon: 'fa-brain' },
        { name: 'Database', status: 'Connected', icon: 'fa-database' },
        { name: 'Scanner', status: 'Processing', icon: 'fa-search' },
        { name: 'Alerts', status: 'Live', icon: 'fa-bell' }
    ];
    
    const items = components || defaultComponents;
    
    items.forEach((comp, index) => {
        const card = document.createElement('div');
        card.className = 'snake-card';
        
        // Add snake border
        const snakeBorder = document.createElement('div');
        snakeBorder.className = 'snake-border';
        card.appendChild(snakeBorder);
        
        // Determine icon
        const icon = comp.icon || getIconForComponent(comp.name);
        
        // Determine status class
        let statusClass = 'status-active';
        const status = comp.status?.toLowerCase() || '';
        if (status.includes('run')) statusClass = 'status-running';
        else if (status.includes('process')) statusClass = 'status-processing';
        else if (status.includes('connect')) statusClass = 'status-connected';
        else if (status.includes('live')) statusClass = 'status-live';
        else if (status.includes('active')) statusClass = 'status-active';
        
        card.innerHTML = `
            <div class="card-icon">
                <i class="fas ${icon}" style="color: #3aa0ff;"></i>
            </div>
            <div class="card-title">${escapeHtml(comp.name || 'Component')}</div>
            <div class="card-status ${statusClass}">${escapeHtml(comp.status || 'Unknown')}</div>
        `;
        
        container.appendChild(card);
    });
}

function getIconForComponent(name) {
    const nameLower = (name || '').toLowerCase();
    if (nameLower.includes('api')) return 'fa-cloud';
    if (nameLower.includes('ml') || nameLower.includes('ai')) return 'fa-brain';
    if (nameLower.includes('db') || nameLower.includes('database')) return 'fa-database';
    if (nameLower.includes('scan')) return 'fa-search';
    if (nameLower.includes('alert')) return 'fa-bell';
    if (nameLower.includes('email')) return 'fa-envelope';
    if (nameLower.includes('url')) return 'fa-link';
    if (nameLower.includes('network')) return 'fa-network-wired';
    return 'fa-microchip';
}

// ========================================
// Update Graph
// ========================================
let chart = null;

function updateGraph(graphData) {
    const ctx = document.getElementById('systemGraph')?.getContext('2d');
    if (!ctx) return;
    
    const defaultData = [10, 20, 40, 30, 50, 45, 60, 55, 70, 65, 80, 75];
    const data = graphData || defaultData;
    
    if (chart) {
        chart.destroy();
    }
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({ length: data.length }, (_, i) => `${i * 2}s`),
            datasets: [{
                label: 'System Activity',
                data: data,
                borderColor: '#3aa0ff',
                backgroundColor: 'rgba(58, 160, 255, 0.1)',
                borderWidth: 2,
                pointBackgroundColor: '#8a2be2',
                pointBorderColor: '#ffffff',
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(11, 18, 33, 0.9)',
                    titleColor: '#3aa0ff',
                    bodyColor: '#ffffff',
                    borderColor: '#8a2be2',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                }
            }
        }
    });
}

// ========================================
// Update Metrics Grid (12 Cards)
// ========================================
function updateMetricsGrid(metrics) {
    const container = document.getElementById('metricsGrid');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Define 12 default metrics with variations
    const defaultMetrics = [
        { label: 'CPU Usage', value: '65', unit: '%', trend: '+2%', trendUp: true },
        { label: 'Memory', value: '72', unit: '%', trend: '+5%', trendUp: true },
        { label: 'Threat Count', value: '128', unit: '', trend: '-8', trendUp: false },
        { label: 'Active Scans', value: '24', unit: '', trend: '+3', trendUp: true },
        { label: 'ML Accuracy', value: '98.5', unit: '%', trend: '+0.2%', trendUp: true },
        { label: 'API Latency', value: '124', unit: 'ms', trend: '-12ms', trendUp: false },
        { label: 'Database QPS', value: '856', unit: '/s', trend: '+45', trendUp: true },
        { label: 'Alert Rate', value: '32', unit: '/min', trend: '+5', trendUp: true },
        { label: 'Model Version', value: '2.3.1', unit: '', trend: 'latest', trendUp: true },
        { label: 'Queue Size', value: '12', unit: '', trend: '-3', trendUp: false },
        { label: 'Error Rate', value: '0.02', unit: '%', trend: '-0.01%', trendUp: false },
        { label: 'Uptime', value: '99.98', unit: '%', trend: 'stable', trendUp: true }
    ];
    
    const items = metrics || defaultMetrics;
    
    items.slice(0, 12).forEach((metric, index) => {
        const card = document.createElement('div');
        card.className = 'metric-card';
        
        const trendClass = metric.trendUp ? 'trend-up' : 'trend-down';
        const trendIcon = metric.trendUp ? 'fa-arrow-up' : 'fa-arrow-down';
        
        // Determine color based on value for some metrics
        let valueColor = '#ffffff';
        if (metric.label?.toLowerCase().includes('cpu') || metric.label?.toLowerCase().includes('memory')) {
            const val = parseInt(metric.value) || 0;
            if (val > 80) valueColor = '#ff4d6d';
            else if (val > 60) valueColor = '#ffaa00';
            else valueColor = '#00ffd0';
        } else if (metric.label?.toLowerCase().includes('threat')) {
            const val = parseInt(metric.value) || 0;
            if (val > 100) valueColor = '#ff4d6d';
            else if (val > 50) valueColor = '#ffaa00';
            else valueColor = '#00ffd0';
        } else {
            valueColor = getComputedStyle(card).getPropertyValue('--border-color') || '#3aa0ff';
        }
        
        card.innerHTML = `
            <div class="metric-label">${escapeHtml(metric.label || 'Metric')}</div>
            <div class="metric-value" style="color: ${valueColor};">${escapeHtml(metric.value || '0')}<span class="metric-unit">${escapeHtml(metric.unit || '')}</span></div>
            <div class="metric-trend ${trendClass}">
                <i class="fas ${trendIcon}"></i>
                <span>${escapeHtml(metric.trend || '0%')}</span>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// ========================================
// Update Table
// ========================================
function updateTable(tableData) {
    const tbody = document.getElementById('systemTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const defaultTable = [
        { module: 'Email Scanner', status: 'OK', latency: '120ms', risk: 'Low', time: '2s ago' },
        { module: 'URL Intel', status: 'OK', latency: '85ms', risk: 'Low', time: '1s ago' },
        { module: 'Network Scanner', status: 'Warning', latency: '350ms', risk: 'Medium', time: '5s ago' },
        { module: 'ML Engine', status: 'OK', latency: '210ms', risk: 'Low', time: '3s ago' },
        { module: 'Database', status: 'Critical', latency: '950ms', risk: 'High', time: '8s ago' },
        { module: 'Alert System', status: 'OK', latency: '45ms', risk: 'Low', time: '1s ago' }
    ];
    
    const items = tableData || defaultTable;
    
    items.forEach(item => {
        const row = document.createElement('tr');
        
        // Determine status class
        let statusClass = 'status-ok';
        const status = (item.status || '').toLowerCase();
        if (status.includes('warn')) statusClass = 'status-warning';
        else if (status.includes('crit')) statusClass = 'status-critical';
        
        // Determine risk color
        let riskColor = '#00ffd0';
        const risk = (item.risk || '').toLowerCase();
        if (risk.includes('high')) riskColor = '#ff4d6d';
        else if (risk.includes('medium')) riskColor = '#ffaa00';
        
        row.innerHTML = `
            <td>${escapeHtml(item.module || '—')}</td>
            <td><span class="status-badge ${statusClass}">${escapeHtml(item.status || 'UNKNOWN')}</span></td>
            <td>${escapeHtml(item.latency || '—')}</td>
            <td style="color: ${riskColor};">${escapeHtml(item.risk || '—')}</td>
            <td>${escapeHtml(item.time || '—')}</td>
        `;
        
        tbody.appendChild(row);
    });
}

// ========================================
// Utility Functions
// ========================================
function showNotification(message, type = 'info') {
    console.log(`${type}: ${message}`);
    
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
        `;
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    toast.style.cssText = `
        padding: 1rem 1.5rem;
        margin-bottom: 10px;
        background: rgba(11, 18, 33, 0.95);
        backdrop-filter: blur(10px);
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#3aa0ff'};
        border-radius: 12px;
        color: #fff;
        font-family: 'JetBrains Mono', monospace;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
        animation: slideIn 0.3s ease;
    `;
    
    toast.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}" style="margin-right: 10px; color: ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#3aa0ff'};"></i>
        <span>${escapeHtml(message)}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return String(unsafe)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Add CSS animations if not already present
if (!document.getElementById('toastAnimations')) {
    const style = document.createElement('style');
    style.id = 'toastAnimations';
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}