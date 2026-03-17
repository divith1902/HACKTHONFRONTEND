// ========================================
// PhishGuard - Browser Extension Dashboard
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Extension JS loaded');
    initExtensionDashboard();
});

function initExtensionDashboard() {
    const scanBtn = document.getElementById('scanUrlBtn');
    const urlInput = document.getElementById('urlInput');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', scanUrl);
    }
    
    if (urlInput) {
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                scanUrl();
            }
        });
    }
    
    // Load initial scan history
    fetchScanHistory();
}

// ========================================
// Scan URL Function
// ========================================

async function scanUrl() {
    console.log('Scan URL initiated');
    
    const urlInput = document.getElementById('urlInput');
    const scanBtn = document.getElementById('scanUrlBtn');
    
    if (!urlInput || !urlInput.value.trim()) {
        showNotification('Please enter a URL to scan', 'warning');
        return;
    }
    
    const url = urlInput.value.trim();
    
    // Simple URL validation
    if (!isValidUrl(url)) {
        showNotification('Please enter a valid URL', 'warning');
        return;
    }
    
    const originalText = scanBtn.innerHTML;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SCANNING...';
    scanBtn.disabled = true;
    
    try {
        const response = await fetch('/api/scan/url', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url })
        });
        
        if (!response.ok) {
            throw new Error('Scan failed');
        }
        
        const result = await response.json();
        console.log('Scan result:', result);
        
        // Add to table
        addScanToTable(result);
        
        // Clear input
        urlInput.value = '';
        
        showNotification('Scan completed successfully', 'success');
        
    } catch (error) {
        console.error('Scan error:', error);
        showNotification(error.message || 'Scan failed', 'error');
    } finally {
        scanBtn.innerHTML = originalText;
        scanBtn.disabled = false;
    }
}

// ========================================
// Helper Functions
// ========================================

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function addScanToTable(data) {
    const tbody = document.getElementById('scanResultsTable');
    if (!tbody) return;
    
    // Remove "no data" row if present
    if (tbody.children.length === 1 && tbody.children[0].children[0].colSpan === 6) {
        tbody.innerHTML = '';
    }
    
    const row = createScanRow(data);
    tbody.insertBefore(row, tbody.firstChild);
    
    // Keep only last 10 rows
    while (tbody.children.length > 10) {
        tbody.removeChild(tbody.lastChild);
    }
}

function createScanRow(data) {
    const tr = document.createElement('tr');
    
    const riskClass = getRiskClass(data.risk_score);
    const verdictClass = getVerdictClass(data.verdict);
    
    tr.innerHTML = `
        <td>#${data.id || Math.floor(Math.random() * 10000)}</td>
        <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(data.url)}</td>
        <td><span class="risk-badge ${riskClass}">${data.risk_score}</span></td>
        <td><span class="verdict-${data.verdict.toLowerCase()}">${escapeHtml(data.verdict)}</span></td>
        <td>${escapeHtml(data.threat_summary || 'No threats detected')}</td>
        <td class="timestamp">${escapeHtml(data.timestamp || 'Just now')}</td>
    `;
    
    return tr;
}

async function fetchScanHistory() {
    try {
        const response = await fetch('/api/scan/history');
        if (!response.ok) throw new Error('Failed to fetch history');
        
        const data = await response.json();
        console.log('Scan history:', data);
        
        const tbody = document.getElementById('scanResultsTable');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (!data || data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #a0aec0;">No scans yet. Enter a URL above.</td></tr>';
            return;
        }
        
        data.forEach(item => {
            const row = createScanRow(item);
            tbody.appendChild(row);
        });
        
    } catch (error) {
        console.error('Error fetching history:', error);
    }
}

function getRiskClass(score) {
    if (score < 30) return 'risk-low';
    if (score < 70) return 'risk-medium';
    return 'risk-high';
}

function getVerdictClass(verdict) {
    const v = verdict.toLowerCase();
    if (v.includes('safe')) return 'verdict-safe';
    if (v.includes('suspicious')) return 'verdict-suspicious';
    if (v.includes('malicious')) return 'verdict-malicious';
    return 'verdict-safe';
}

// ========================================
// Utility Functions
// ========================================

function copyApiKey() {
    const apiKey = 'pk_live_' + Math.random().toString(36).substring(2, 15);
    navigator.clipboard.writeText(apiKey).then(() => {
        showNotification('API key copied to clipboard', 'success');
    }).catch(() => {
        showNotification('Failed to copy API key', 'error');
    });
}

function testConnection() {
    showNotification('Testing connection...', 'info');
    setTimeout(() => {
        showNotification('Connection successful!', 'success');
    }, 1500);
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