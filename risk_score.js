// ========================================
// PhishGuard - Risk Score Aggregator
// Combine multi-phase scan intelligence
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Risk Score Aggregator JS loaded');
    initRiskAggregator();
});

function initRiskAggregator() {
    const calcBtn = document.getElementById('calcScoreBtn');
    
    if (calcBtn) {
        calcBtn.addEventListener('click', calculateScore);
    }
    
    // Load history
    fetchHistory();
}

// ========================================
// Calculate Score
// ========================================

async function calculateScore() {
    console.log('Calculating risk score...');
    
    const calcBtn = document.getElementById('calcScoreBtn');
    const originalText = calcBtn.innerHTML;
    
    // Collect input values (only non-empty)
    const inputs = {
        email: document.getElementById('emailId')?.value || '',
        url: document.getElementById('urlId')?.value || '',
        network: document.getElementById('networkId')?.value || '',
        attachment: document.getElementById('attachmentId')?.value || '',
        ai: document.getElementById('aiId')?.value || '',
        image: document.getElementById('imageId')?.value || ''
    };
    
    // Filter out empty values
    const payload = {};
    Object.keys(inputs).forEach(key => {
        if (inputs[key].trim()) {
            payload[key] = inputs[key].trim();
        }
    });
    
    // Check if at least one input is provided
    if (Object.keys(payload).length === 0) {
        showNotification('Please enter at least one scan ID', 'warning');
        return;
    }
    
    try {
        calcBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> CALCULATING...';
        calcBtn.disabled = true;
        
        const response = await fetch('/api/risk/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            throw new Error('Calculation failed');
        }
        
        const result = await response.json();
        console.log('Calculation result:', result);
        
        // Update UI with results
        updateResults(result);
        
        // Refresh history
        fetchHistory();
        
        showNotification('Risk score calculated', 'success');
        
    } catch (error) {
        console.error('Calculation error:', error);
        showNotification(error.message || 'Calculation failed', 'error');
    } finally {
        calcBtn.innerHTML = originalText;
        calcBtn.disabled = false;
    }
}

// ========================================
// Update Results UI
// ========================================

function updateResults(data) {
    updateFinalScore(data.final_score, data.verdict, data.confidence);
    updateBreakdown(data.breakdown);
}

function updateFinalScore(score, verdict, confidence) {
    const scoreEl = document.getElementById('finalScore');
    const verdictEl = document.getElementById('finalVerdict');
    const confidenceEl = document.getElementById('finalConfidence');
    const progressFill = document.getElementById('progressFill');
    
    if (scoreEl) {
        // Animate score counting
        animateNumber(scoreEl, 0, score);
        
        // Set color based on score
        scoreEl.className = 'final-score';
        if (score < 30) {
            scoreEl.classList.add('score-safe');
        } else if (score < 70) {
            scoreEl.classList.add('score-suspicious');
        } else {
            scoreEl.classList.add('score-malicious');
        }
    }
    
    if (verdictEl) {
        verdictEl.textContent = verdict;
        verdictEl.style.color = getScoreColor(score);
    }
    
    if (confidenceEl) {
        confidenceEl.textContent = confidence + '%';
    }
    
    if (progressFill) {
        progressFill.style.width = score + '%';
        progressFill.style.background = `linear-gradient(90deg, ${getScoreColor(score)}, #bf40bf)`;
    }
}

function updateBreakdown(breakdown) {
    const container = document.getElementById('breakdownList');
    if (!container) return;
    
    container.innerHTML = '';
    
    const items = [
        { key: 'email', label: 'Email Score', icon: 'envelope' },
        { key: 'url', label: 'URL Score', icon: 'link' },
        { key: 'network', label: 'Network Score', icon: 'network-wired' },
        { key: 'attachment', label: 'Attachment Score', icon: 'paperclip' },
        { key: 'ai', label: 'AI Score', icon: 'brain' },
        { key: 'image', label: 'Image Score', icon: 'image' }
    ];
    
    items.forEach(item => {
        if (breakdown[item.key] !== undefined) {
            const div = createBreakdownItem(item, breakdown[item.key]);
            container.appendChild(div);
        }
    });
}

function createBreakdownItem(item, score) {
    const div = document.createElement('div');
    div.className = 'breakdown-item';
    div.innerHTML = `
        <div class="breakdown-title">
            <i class="fas fa-${item.icon}"></i>
            <span>${item.label}</span>
        </div>
        <div class="breakdown-score">
            <span class="breakdown-value" style="color: ${getScoreColor(score)};">${score}</span>
            <div class="breakdown-bar">
                <div class="breakdown-fill" style="width: ${score}%; background: linear-gradient(90deg, ${getScoreColor(score)}, #bf40bf);"></div>
            </div>
        </div>
    `;
    return div;
}

// ========================================
// Fetch History
// ========================================

async function fetchHistory() {
    console.log('Fetching aggregation history...');
    
    try {
        const response = await fetch('/api/risk/history');
        if (!response.ok) throw new Error('Failed to fetch history');
        
        const data = await response.json();
        console.log('History received:', data);
        
        updateHistoryTable(data);
        
    } catch (error) {
        console.error('Error fetching history:', error);
    }
}

function updateHistoryTable(history) {
    const tbody = document.getElementById('aggregationTable');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!history || history.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; color: #a0aec0;">No history available</td></tr>';
        return;
    }
    
    history.slice(0, 10).forEach(item => {
        const row = createHistoryRow(item);
        tbody.appendChild(row);
    });
}

function createHistoryRow(item) {
    const tr = document.createElement('tr');
    
    // Count phases used
    const phases = [];
    if (item.email) phases.push('Email');
    if (item.url) phases.push('URL');
    if (item.network) phases.push('Network');
    if (item.attachment) phases.push('Attach');
    if (item.ai) phases.push('AI');
    if (item.image) phases.push('Image');
    
    const phasesText = phases.join(', ') || 'None';
    
    // Determine verdict class
    let verdictClass = 'verdict-safe';
    if (item.final_score >= 70) verdictClass = 'verdict-malicious';
    else if (item.final_score >= 30) verdictClass = 'verdict-suspicious';
    
    tr.innerHTML = `
        <td>#${item.id || '—'}</td>
        <td>${escapeHtml(phasesText)}</td>
        <td>${item.email || '—'}</td>
        <td>${item.url || '—'}</td>
        <td>${item.network || '—'}</td>
        <td>${item.attachment || '—'}</td>
        <td>${item.ai || '—'}</td>
        <td>${item.image || '—'}</td>
        <td style="color: ${getScoreColor(item.final_score)};">${item.final_score}</td>
        <td><span class="history-verdict ${verdictClass}">${escapeHtml(item.verdict)}</span></td>
        <td>${escapeHtml(item.created || 'Just now')}</td>
    `;
    
    return tr;
}

// ========================================
// Helper Functions
// ========================================

function getScoreColor(score) {
    if (score < 30) return '#00ff9c';
    if (score < 70) return '#ffaa00';
    return '#ff4d6d';
}

function animateNumber(element, start, end) {
    if (!element) return;
    if (start === end) {
        element.textContent = end;
        return;
    }
    
    const duration = 1000;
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
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ff9c' : '#bf40bf'};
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