// ========================================
// PhishGuard - Threat Explanation & Awareness
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Threat Explanation JS loaded');
    initThreatExplanation();
});

function initThreatExplanation() {
    const generateBtn = document.getElementById('generateExplainBtn');
    
    if (generateBtn) {
        generateBtn.addEventListener('click', generateExplanation);
    }
    
    // Generate floating letters
    generateFloatingLetters();
}

// ========================================
// Generate Floating Letters Background
// ========================================

function generateFloatingLetters() {
    const container = document.getElementById('floatingLetters');
    if (!container) return;
    
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const numLetters = 50;
    
    for (let i = 0; i < numLetters; i++) {
        const letter = document.createElement('span');
        letter.className = 'floating-letter';
        letter.textContent = letters[Math.floor(Math.random() * letters.length)];
        
        // Random position
        letter.style.left = Math.random() * 100 + '%';
        letter.style.top = Math.random() * 100 + '%';
        
        // Random animation duration
        const duration = 20 + Math.random() * 20;
        letter.style.animationDuration = duration + 's';
        
        // Random delay
        letter.style.animationDelay = (Math.random() * -20) + 's';
        
        container.appendChild(letter);
    }
}

// ========================================
// Generate Explanation
// ========================================

async function generateExplanation() {
    console.log('Generating threat explanation...');
    
    const generateBtn = document.getElementById('generateExplainBtn');
    const originalText = generateBtn.innerHTML;
    
    // Collect input values
    const text = document.getElementById('threatText')?.value || '';
    const verdict = document.getElementById('threatVerdict')?.value || 'SUSPICIOUS';
    const module = document.getElementById('threatModule')?.value || 'URL';
    const riskScore = parseInt(document.getElementById('threatRisk')?.value) || 50;
    
    if (!text.trim()) {
        showNotification('Please enter threat description', 'warning');
        return;
    }
    
    try {
        generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> GENERATING...';
        generateBtn.disabled = true;
        
        const response = await fetch('/api/threat/explain', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: text,
                verdict: verdict,
                module: module,
                risk_score: riskScore
            })
        });
        
        if (!response.ok) {
            throw new Error('Generation failed');
        }
        
        const result = await response.json();
        console.log('Explanation result:', result);
        
        // Update cards with results
        updateExplanationCards(result);
        
        showNotification('Explanation generated', 'success');
        
    } catch (error) {
        console.error('Generation error:', error);
        showNotification(error.message || 'Generation failed', 'error');
    } finally {
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;
    }
}

// ========================================
// Update UI Cards
// ========================================

function updateExplanationCards(data) {
    // Update Explanation card
    const explanationEl = document.getElementById('explanationText');
    if (explanationEl && data.explanation) {
        explanationEl.innerHTML = formatExplanation(data.explanation);
    }
    
    // Update Risk Insight card
    const riskEl = document.getElementById('riskInsightText');
    if (riskEl && data.risk_analysis) {
        riskEl.innerHTML = formatRiskAnalysis(data.risk_analysis);
    }
    
    // Update Recommendations card
    const recEl = document.getElementById('recommendationsText');
    if (recEl && data.recommendations) {
        recEl.innerHTML = formatRecommendations(data.recommendations);
    }
}

function formatExplanation(text) {
    if (Array.isArray(text)) {
        let html = '<ul>';
        text.forEach(item => {
            html += `<li>${escapeHtml(item)}</li>`;
        });
        html += '</ul>';
        return html;
    }
    return `<p>${escapeHtml(text)}</p>`;
}

function formatRiskAnalysis(analysis) {
    if (Array.isArray(analysis)) {
        let html = '<ul>';
        analysis.forEach(item => {
            // Check for risk level indicators
            let className = '';
            if (item.toLowerCase().includes('high') || item.toLowerCase().includes('critical')) {
                className = 'risk-highlight';
            } else if (item.toLowerCase().includes('medium')) {
                className = 'risk-medium';
            } else if (item.toLowerCase().includes('low')) {
                className = 'risk-low';
            }
            
            html += `<li><span class="${className}">${escapeHtml(item)}</span></li>`;
        });
        html += '</ul>';
        return html;
    }
    return `<p>${escapeHtml(analysis)}</p>`;
}

function formatRecommendations(recs) {
    if (Array.isArray(recs)) {
        let html = '<ul>';
        recs.forEach(item => {
            let icon = 'fa-shield-alt';
            if (item.toLowerCase().includes('block')) {
                icon = 'fa-ban';
            } else if (item.toLowerCase().includes('alert')) {
                icon = 'fa-bell';
            } else if (item.toLowerCase().includes('update')) {
                icon = 'fa-sync';
            }
            html += `<li><i class="fas ${icon}" style="margin-right: 8px; color: #3aa0ff;"></i>${escapeHtml(item)}</li>`;
        });
        html += '</ul>';
        return html;
    }
    return `<p>${escapeHtml(recs)}</p>`;
}

// ========================================
// Utility Functions
// ========================================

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

// Add CSS animations if not already present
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