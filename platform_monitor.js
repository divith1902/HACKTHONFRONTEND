// ========================================
// PhishGuard - Platform Monitor
// Real-time Threat Monitoring & Watchlist Engine
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Platform Monitor JS loaded');
    initPlatformMonitor();
});

function initPlatformMonitor() {
    const addBtn = document.getElementById('addMonitorBtn');
    
    if (addBtn) {
        addBtn.addEventListener('click', handleAddTarget);
    }
    
    // Initial data load
    refreshWatchlist();
    refreshThreatFeed();
    updateRiskTrend();
    
    // Auto refresh every 5 seconds
    setInterval(() => {
        refreshWatchlist();
        refreshThreatFeed();
        updateRiskTrend();
    }, 5000);
}

// ========================================
// Handle Add Target
// ========================================

async function handleAddTarget() {
    console.log('Adding target to watchlist');
    
    const urlInput = document.getElementById('monitorUrl');
    const labelInput = document.getElementById('monitorLabel');
    const intervalInput = document.getElementById('monitorInterval');
    const thresholdInput = document.getElementById('monitorThreshold');
    const addBtn = document.getElementById('addMonitorBtn');
    
    if (!urlInput || !urlInput.value.trim()) {
        showNotification('Please enter a URL', 'warning');
        return;
    }
    
    if (!labelInput || !labelInput.value.trim()) {
        showNotification('Please enter a label', 'warning');
        return;
    }
    
    const originalText = addBtn.innerHTML;
    addBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ADDING...';
    addBtn.disabled = true;
    
    try {
        const response = await fetch('/api/monitor/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: urlInput.value.trim(),
                label: labelInput.value.trim(),
                interval: parseInt(intervalInput.value) || 60,
                threshold: parseInt(thresholdInput.value) || 50
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to add target');
        }
        
        const result = await response.json();
        console.log('Target added:', result);
        
        // Clear inputs
        urlInput.value = '';
        labelInput.value = '';
        intervalInput.value = '60';
        thresholdInput.value = '50';
        
        // Refresh watchlist
        refreshWatchlist();
        showNotification('Target added to watchlist', 'success');
        
    } catch (error) {
        console.error('Error adding target:', error);
        showNotification(error.message || 'Failed to add target', 'error');
    } finally {
        addBtn.innerHTML = originalText;
        addBtn.disabled = false;
    }
}

// ========================================
// Refresh Watchlist
// ========================================

async function refreshWatchlist() {
    try {
        const response = await fetch('/api/monitor/list');
        if (!response.ok) throw new Error('Failed to fetch watchlist');
        
        const data = await response.json();
        console.log('Watchlist updated:', data);
        
        updateWatchlistTable(data);
        
    } catch (error) {
        console.error('Error refreshing watchlist:', error);
    }
}

function updateWatchlistTable(items) {
    const tbody = document.getElementById('watchlistTable');
    const countSpan = document.getElementById('watchlistCount');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!items || items.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="8" style="text-align: center; color: #a0aec0;">No items in watchlist</td>';
        tbody.appendChild(row);
        if (countSpan) countSpan.textContent = '0 items';
        return;
    }
    
    items.forEach(item => {
        const row = createWatchlistRow(item);
        tbody.appendChild(row);
    });
    
    if (countSpan) countSpan.textContent = `${items.length} items`;
}

function createWatchlistRow(item) {
    const tr = document.createElement('tr');
    tr.id = `watchlist-${item.id}`;
    
    const riskClass = getRiskClass(item.risk);
    const verdictClass = getVerdictClass(item.verdict);
    
    tr.innerHTML = `
        <td>${escapeHtml(item.label)}</td>
        <td>${escapeHtml(item.url)}</td>
        <td>${item.interval}s</td>
        <td>${item.threshold}</td>
        <td>${escapeHtml(item.last_scanned)}</td>
        <td><span class="risk-badge ${riskClass}">${item.risk}</span></td>
        <td><span class="risk-badge ${verdictClass}">${escapeHtml(item.verdict)}</span></td>
        <td><button class="remove-btn" onclick="removeFromWatchlist('${item.id}')"><i class="fas fa-trash"></i> Remove</button></td>
    `;
    
    return tr;
}

// ========================================
// Remove from Watchlist
// ========================================

window.removeFromWatchlist = async function(id) {
    console.log('Removing target:', id);
    
    try {
        const response = await fetch('/api/monitor/remove', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id })
        });
        
        if (!response.ok) throw new Error('Failed to remove target');
        
        refreshWatchlist();
        showNotification('Target removed from watchlist', 'success');
        
    } catch (error) {
        console.error('Error removing target:', error);
        showNotification(error.message || 'Failed to remove target', 'error');
    }
};

// ========================================
// Refresh Threat Feed
// ========================================

async function refreshThreatFeed() {
    try {
        const response = await fetch('/api/monitor/feed');
        if (!response.ok) throw new Error('Failed to fetch threat feed');
        
        const data = await response.json();
        console.log('Threat feed updated:', data);
        
        updateThreatFeed(data);
        
    } catch (error) {
        console.error('Error refreshing threat feed:', error);
    }
}

function updateThreatFeed(items) {
    const tbody = document.getElementById('threatFeed');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!items || items.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="5" style="text-align: center; color: #a0aec0;">No recent threats</td>';
        tbody.appendChild(row);
        return;
    }
    
    items.forEach(item => {
        const row = createFeedRow(item);
        tbody.appendChild(row);
    });
}

function createFeedRow(item) {
    const tr = document.createElement('tr');
    
    const riskClass = getRiskClass(item.risk);
    const verdictClass = getVerdictClass(item.verdict);
    
    tr.innerHTML = `
        <td>${escapeHtml(item.module)}</td>
        <td>${escapeHtml(item.reference)}</td>
        <td><span class="risk-badge ${riskClass}">${item.risk}</span></td>
        <td><span class="risk-badge ${verdictClass}">${escapeHtml(item.verdict)}</span></td>
        <td class="timestamp">${escapeHtml(item.time)}</td>
    `;
    
    return tr;
}

// ========================================
// Update Risk Trend
// ========================================

function updateRiskTrend() {
    const container = document.getElementById('trendContainer');
    if (!container) return;
    
    // Generate random trend data
    const hours = ['00', '04', '08', '12', '16', '20'];
    const values = hours.map(() => Math.floor(Math.random() * 100));
    
    container.innerHTML = '';
    
    hours.forEach((hour, index) => {
        const bar = document.createElement('div');
        bar.className = 'trend-bar';
        bar.style.height = `${values[index]}%`;
        bar.setAttribute('data-value', values[index]);
        container.appendChild(bar);
        
        const label = document.createElement('div');
        label.className = 'trend-label';
        label.textContent = hour;
        container.appendChild(label);
    });
}

// ========================================
// Helper Functions
// ========================================

function getRiskClass(risk) {
    const score = parseInt(risk);
    if (score < 30) return 'risk-low';
    if (score < 60) return 'risk-medium';
    return 'risk-high';
}

function getVerdictClass(verdict) {
    const v = verdict.toLowerCase();
    if (v.includes('safe')) return 'risk-low';
    if (v.includes('suspicious')) return 'risk-medium';
    if (v.includes('malicious')) return 'risk-high';
    return 'risk-medium';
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

function showNotification(message, type = 'info') {
    console.log(`${type}: ${message}`);
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: rgba(11, 18, 33, 0.9);
        backdrop-filter: blur(10px);
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#3aa0ff'};
        border-radius: 12px;
        color: #fff;
        font-family: 'JetBrains Mono', monospace;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    toast.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}" style="margin-right: 10px;"></i>
        <span>${escapeHtml(message)}</span>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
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