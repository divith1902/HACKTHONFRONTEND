// ========================================
// PhishGuard - URL Intelligence Module
// Dynamic URL Analysis
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('URL Intelligence JS loaded');
    initURLIntel();
});

function initURLIntel() {
    const scanBtn = document.getElementById('urlScanBtn');
    const urlInput = document.getElementById('urlInput');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', handleURLScan);
    }
    
    if (urlInput) {
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleURLScan();
            }
        });
    }
}

// ========================================
// Handle URL Scan
// ========================================
async function handleURLScan() {
    console.log('URL scan started');
    
    const urlInput = document.getElementById('urlInput');
    const scanBtn = document.getElementById('urlScanBtn');
    
    if (!urlInput || !urlInput.value.trim()) {
        showNotification('Please enter a URL to scan', 'warning');
        return;
    }

    const url = urlInput.value.trim();
    
    // Simple URL validation
    if (!isValidURL(url)) {
        showNotification('Please enter a valid URL or domain', 'warning');
        return;
    }
    
    // Show loading state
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
        console.log('URL scan result:', result);
        
        // Update UI with results
        updateURLResults(result);
        
        showNotification('URL scan completed successfully', 'success');
        
    } catch (error) {
        console.error('URL scan error:', error);
        showNotification(error.message || 'Scan failed', 'error');
    } finally {
        // Restore button state
        scanBtn.innerHTML = originalText;
        scanBtn.disabled = false;
    }
}

function isValidURL(url) {
    // Simple validation - accepts domains and URLs
    const pattern = /^(https?:\/\/)?([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/;
    return pattern.test(url);
}

// ========================================
// Update UI with Results
// ========================================
function updateURLResults(data) {
    console.log('Updating URL results:', data);
    
    // Domain Information
    updateElement('domainName', data.domain || '—');
    updateElement('domainRegistrar', data.registrar || '—');
    updateElement('domainCreated', data.created || '—');
    updateElement('domainExpiry', data.expiry || '—');
    
    // SSL Certificate
    updateElement('sslValid', data.ssl_valid ? 'Yes' : 'No');
    if (data.ssl_valid) {
        document.getElementById('sslValid').style.color = '#00ff9c';
    } else {
        document.getElementById('sslValid').style.color = '#ff4d6d';
    }
    updateElement('sslIssuer', data.ssl_issuer || '—');
    updateElement('sslExpiry', data.ssl_expiry || '—');
    updateElement('sslDaysLeft', data.ssl_days_left || '—');
    
    // Hosting Information
    updateElement('hostingIp', data.ip_address || '—');
    updateElement('hostingNameservers', data.nameservers || '—');
    updateElement('hostingLocation', data.location || '—');
    
    // DNS Records
    updateElement('dnsARecord', data.a_record || '—');
    updateElement('dnsMXRecords', data.mx_records || '—');
    updateElement('dnsTXTRecords', data.txt_records || '—');
    
    // Risk Score (update circle and value)
    const riskScore = data.risk_score || 0;
    const riskValue = document.getElementById('riskScoreValue');
    const riskLevel = document.getElementById('riskLevel');
    const riskCircle = document.getElementById('riskCircleFill');
    
    if (riskValue) {
        riskValue.textContent = riskScore;
        
        // Set color based on risk score
        let color;
        if (riskScore >= 70) {
            color = '#ff4d6d';
            riskLevel.textContent = 'HIGH';
        } else if (riskScore >= 40) {
            color = '#ffaa00';
            riskLevel.textContent = 'MEDIUM';
        } else {
            color = '#00ffd0';
            riskLevel.textContent = 'LOW';
        }
        
        riskValue.style.color = color;
        
        // Update circle
        if (riskCircle) {
            const circumference = 2 * Math.PI * 45;
            const offset = circumference - (riskScore / 100) * circumference;
            riskCircle.style.strokeDasharray = circumference;
            riskCircle.style.strokeDashoffset = offset;
            riskCircle.style.stroke = color;
        }
    }
    
    // Heuristic Score
    updateElement('heuristicScore', data.heuristic_score || '—');
    updateElement('heuristicConfidence', data.heuristic_confidence ? data.heuristic_confidence + '%' : '—');
    updateElement('heuristicFindings', data.heuristic_findings || '—');
    
    // ML Score
    updateElement('mlScore', data.ml_score || '—');
    updateElement('mlModel', data.ml_model || '—');
    updateElement('mlPrediction', data.ml_prediction || '—');
    
    // Combined Risk
    updateElement('combinedScore', data.combined_score || '—');
    updateElement('combinedRiskLevel', data.combined_risk || '—');
    updateElement('combinedConfidence', data.combined_confidence ? data.combined_confidence + '%' : '—');
    
    // Risk Flags
    const flagsContainer = document.getElementById('riskFlagsContainer');
    if (flagsContainer && data.flags) {
        flagsContainer.innerHTML = '';
        
        if (data.flags.length === 0) {
            const flagSpan = document.createElement('span');
            flagSpan.className = 'flag-tag';
            flagSpan.textContent = 'No flags';
            flagsContainer.appendChild(flagSpan);
        } else {
            data.flags.forEach(flag => {
                const flagSpan = document.createElement('span');
                flagSpan.className = `flag-tag ${flag.class || ''}`;
                flagSpan.textContent = flag.text;
                flagsContainer.appendChild(flagSpan);
            });
        }
    }
    
    // Threat Summary
    const summaryElement = document.getElementById('threatSummary');
    if (summaryElement && data.summary) {
        summaryElement.innerHTML = `<p>${escapeHtml(data.summary)}</p>`;
    }
}

function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// ========================================
// Utility Functions
// ========================================
function showNotification(message, type = 'info') {
    console.log(`${type}: ${message}`);
    
    // Create toast container if it doesn't exist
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