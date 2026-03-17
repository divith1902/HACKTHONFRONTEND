// ========================================
// PhishGuard - Alerts & Audit Log
// Live alert monitoring and immutable audit trail
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Alerts & Audit JS loaded');
    initAlertsDashboard();
});

function initAlertsDashboard() {
    // Set default dates (last 7 days)
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);
    
    document.getElementById('fromDate').valueAsDate = sevenDaysAgo;
    document.getElementById('toDate').valueAsDate = today;
    
    // Initial data load
    fetchAlerts();
    fetchAuditLogs();
    
    // Auto refresh every 8 seconds
    setInterval(fetchAlerts, 8000);
    setInterval(fetchAuditLogs, 15000);
    
    // Filter button
    document.getElementById('applyFilter')?.addEventListener('click', applyFilters);
    
    // Export button
    document.getElementById('exportCSV')?.addEventListener('click', exportAlerts);
}

// ========================================
// Fetch Alerts
// ========================================

async function fetchAlerts() {
    console.log('Fetching alerts...');
    
    try {
        const response = await fetch('/api/alerts/feed');
        if (!response.ok) throw new Error('Failed to fetch alerts');
        
        const data = await response.json();
        console.log('Alerts received:', data);
        
        updateStats(data);
        updateAlertTable(data);
        
    } catch (error) {
        console.error('Error fetching alerts:', error);
    }
}

// ========================================
// Update Statistics
// ========================================

function updateStats(alerts) {
    const total = alerts.length;
    const open = alerts.filter(a => a.status === 'OPEN').length;
    const critical = alerts.filter(a => a.severity === 'CRITICAL').length;
    const high = alerts.filter(a => a.severity === 'HIGH').length;
    const medium = alerts.filter(a => a.severity === 'MEDIUM').length;
    const low = alerts.filter(a => a.severity === 'LOW').length;
    
    updateStat('alertTotal', total);
    updateStat('alertOpen', open);
    updateStat('alertCritical', critical);
    updateStat('alertHigh', high);
    updateStat('alertMedium', medium);
    updateStat('alertLow', low);
}

function updateStat(id, value) {
    const element = document.getElementById(id);
    if (element) {
        animateNumber(element, parseInt(element.textContent) || 0, value);
    }
}

function animateNumber(element, start, end) {
    if (start === end) return;
    
    const duration = 500;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// ========================================
// Update Alert Table
// ========================================

function updateAlertTable(alerts) {
    const tbody = document.getElementById('alertFeedTable');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!alerts || alerts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #a0aec0;">No alerts found</td></tr>';
        return;
    }
    
    alerts.slice(0, 20).forEach(alert => {
        const row = createAlertRow(alert);
        tbody.appendChild(row);
    });
}

function createAlertRow(alert) {
    const tr = document.createElement('tr');
    
    const severityClass = getSeverityClass(alert.severity);
    const statusClass = getStatusClass(alert.status);
    
    tr.innerHTML = `
        <td>${escapeHtml(alert.module || '—')}</td>
        <td>${escapeHtml(alert.reference || '—')}</td>
        <td><span class="severity-badge ${severityClass}">${alert.risk || 0}</span></td>
        <td><span class="severity-badge ${severityClass}">${escapeHtml(alert.severity || 'UNKNOWN')}</span></td>
        <td><span class="status-badge ${statusClass}">${escapeHtml(alert.status || 'OPEN')}</span></td>
        <td class="timestamp">${escapeHtml(alert.time || 'just now')}</td>
    `;
    
    return tr;
}

// ========================================
// Fetch Audit Logs
// ========================================

async function fetchAuditLogs() {
    console.log('Fetching audit logs...');
    
    try {
        const response = await fetch('/api/audit/logs');
        if (!response.ok) throw new Error('Failed to fetch audit logs');
        
        const data = await response.json();
        console.log('Audit logs received:', data);
        
        updateAuditTable(data);
        
    } catch (error) {
        console.error('Error fetching audit logs:', error);
    }
}

function updateAuditTable(logs) {
    const tbody = document.getElementById('auditTable');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!logs || logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #a0aec0;">No audit logs found</td></tr>';
        return;
    }
    
    logs.slice(0, 15).forEach(log => {
        const row = createAuditRow(log);
        tbody.appendChild(row);
    });
}

function createAuditRow(log) {
    const tr = document.createElement('tr');
    
    tr.innerHTML = `
        <td>#${escapeHtml(log.id || '—')}</td>
        <td><span class="action-badge">${escapeHtml(log.action || '—')}</span></td>
        <td>${escapeHtml(log.actor || 'system')}</td>
        <td>${escapeHtml(log.module || '—')}</td>
        <td>${escapeHtml(log.object || '—')}</td>
        <td>${escapeHtml(log.detail || '—')}</td>
        <td class="timestamp">${escapeHtml(log.time || '—')}</td>
    `;
    
    return tr;
}

// ========================================
// Filter Functions
// ========================================

async function applyFilters() {
    console.log('Applying filters...');
    
    const filters = {
        severity: document.getElementById('filterSeverity')?.value || 'all',
        module: document.getElementById('filterModule')?.value || 'all',
        status: document.getElementById('filterStatus')?.value || 'all',
        from: document.getElementById('fromDate')?.value,
        to: document.getElementById('toDate')?.value
    };
    
    try {
        const response = await fetch('/api/alerts/filter', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(filters)
        });
        
        if (!response.ok) throw new Error('Failed to apply filters');
        
        const data = await response.json();
        console.log('Filtered alerts:', data);
        
        updateAlertTable(data);
        updateStats(data);
        
    } catch (error) {
        console.error('Error applying filters:', error);
    }
}

// ========================================
// Export CSV
// ========================================

async function exportAlerts() {
    console.log('Exporting alerts...');
    
    try {
        const response = await fetch('/api/alerts/export');
        if (!response.ok) throw new Error('Failed to export alerts');
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `alerts_export_${new Date().toISOString().slice(0,10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        
        showNotification('Alerts exported successfully', 'success');
        
    } catch (error) {
        console.error('Error exporting alerts:', error);
        showNotification('Failed to export alerts', 'error');
    }
}

// ========================================
// Helper Functions
// ========================================

function getSeverityClass(severity) {
    const s = severity?.toLowerCase() || '';
    if (s.includes('critical')) return 'severity-critical';
    if (s.includes('high')) return 'severity-high';
    if (s.includes('medium')) return 'severity-medium';
    if (s.includes('low')) return 'severity-low';
    return 'severity-medium';
}

function getStatusClass(status) {
    const s = status?.toLowerCase() || '';
    if (s.includes('open')) return 'status-open';
    if (s.includes('investigating')) return 'status-investigating';
    if (s.includes('resolved')) return 'status-resolved';
    return 'status-open';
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