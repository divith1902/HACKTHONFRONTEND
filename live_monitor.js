// ========================================
// PhishGuard - Live Monitor
// Real-time Threat Activity Dashboard
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Live Monitor JS loaded');
    initLiveMonitor();
});

function initLiveMonitor() {
    // Initialize threshold slider
    const slider = document.getElementById('alertSlider');
    const valueDisplay = document.getElementById('alertValue');
    
    if (slider && valueDisplay) {
        slider.addEventListener('input', () => {
            valueDisplay.textContent = slider.value;
        });
    }
    
    // Initial data load
    fetchLiveData();
    
    // Auto refresh every 5 seconds
    setInterval(fetchLiveData, 5000);
}

// ========================================
// Fetch Live Data
// ========================================

async function fetchLiveData() {
    console.log('Fetching live data...');
    
    try {
        const response = await fetch('/api/live/feed');
        if (!response.ok) throw new Error('Failed to fetch live data');
        
        const data = await response.json();
        console.log('Live data received:', data);
        
        updateStats(data);
        updateFeedTable(data);
        
    } catch (error) {
        console.error('Error fetching live data:', error);
    }
}

// ========================================
// Update Statistics
// ========================================

function updateStats(data) {
    const totalEl = document.getElementById('liveTotal');
    const maliciousEl = document.getElementById('liveMalicious');
    const suspiciousEl = document.getElementById('liveSuspicious');
    const safeEl = document.getElementById('liveSafe');
    
    let total = 0;
    let malicious = 0;
    let suspicious = 0;
    let safe = 0;
    
    data.forEach(item => {
        total++;
        
        const verdict = item.verdict?.toLowerCase() || '';
        if (verdict.includes('malicious')) {
            malicious++;
        } else if (verdict.includes('suspicious')) {
            suspicious++;
        } else if (verdict.includes('safe')) {
            safe++;
        }
    });
    
    if (totalEl) totalEl.textContent = total;
    if (maliciousEl) maliciousEl.textContent = malicious;
    if (suspiciousEl) suspiciousEl.textContent = suspicious;
    if (safeEl) safeEl.textContent = safe;
    
    // Animate numbers
    animateNumber(totalEl, total);
    animateNumber(maliciousEl, malicious);
    animateNumber(suspiciousEl, suspicious);
    animateNumber(safeEl, safe);
}

function animateNumber(element, target) {
    if (!element) return;
    
    const current = parseInt(element.textContent) || 0;
    if (current === target) return;
    
    const step = target > current ? 1 : -1;
    const interval = setInterval(() => {
        const newValue = parseInt(element.textContent) + step;
        element.textContent = newValue;
        
        if (newValue === target) {
            clearInterval(interval);
        }
    }, 20);
}

// ========================================
// Update Feed Table
// ========================================

function updateFeedTable(data) {
    const tbody = document.getElementById('liveFeedTable');
    if (!tbody) return;
    
    const threshold = parseInt(document.getElementById('alertSlider')?.value || 50);
    
    tbody.innerHTML = '';
    
    if (!data || data.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="5" style="text-align: center; color: #a0aec0;">No live data available</td>';
        tbody.appendChild(row);
        return;
    }
    
    data.forEach(item => {
        const row = createFeedRow(item, threshold);
        tbody.appendChild(row);
    });
}

function createFeedRow(item, threshold) {
    const tr = document.createElement('tr');
    
    const risk = item.risk || 0;
    const verdict = item.verdict || 'UNKNOWN';
    const riskClass = getRiskClass(risk);
    const verdictClass = getVerdictClass(verdict);
    
    // Apply alert class if risk >= threshold
    if (risk >= threshold) {
        tr.classList.add('alert-row');
    } else if (verdict.toLowerCase().includes('safe')) {
        tr.classList.add('safe-row');
    }
    
    tr.innerHTML = `
        <td>${escapeHtml(item.module || '—')}</td>
        <td>${escapeHtml(item.reference || '—')}</td>
        <td><span class="risk-badge ${riskClass}">${risk}</span></td>
        <td><span class="risk-badge ${verdictClass}">${escapeHtml(verdict)}</span></td>
        <td class="timestamp">${escapeHtml(item.time || 'just now')}</td>
    `;
    
    return tr;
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