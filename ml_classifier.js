// ========================================
// PhishGuard - ML Classifier Dashboard
// Hybrid AI Detection (Random Forest + BERT)
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('ML Classifier JS loaded');
    initMLClassifier();
});

function initMLClassifier() {
    const classifyBtn = document.getElementById('mlClassifyBtn');
    const urlInput = document.getElementById('mlUrlInput');
    const rfSlider = document.getElementById('rfWeight');
    const bertSlider = document.getElementById('bertWeight');
    
    if (classifyBtn) {
        classifyBtn.addEventListener('click', handleClassification);
    }
    
    if (urlInput) {
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleClassification();
            }
        });
    }
    
    if (rfSlider && bertSlider) {
        rfSlider.addEventListener('input', updateWeights);
        bertSlider.addEventListener('input', updateWeights);
    }
    
    // Initialize background particles
    initNeuralBackground();
}

function updateWeights() {
    const rfSlider = document.getElementById('rfWeight');
    const bertSlider = document.getElementById('bertWeight');
    const rfValue = document.getElementById('rfWeightValue');
    const bertValue = document.getElementById('bertWeightValue');
    const rfDisplay = document.getElementById('rfWeightDisplay');
    const bertDisplay = document.getElementById('bertWeightDisplay');
    const totalSpan = document.getElementById('totalWeight');
    
    let rf = parseFloat(rfSlider.value);
    let bert = parseFloat(bertSlider.value);
    
    // Ensure total is 1.0
    const total = rf + bert;
    if (total > 1.0) {
        if (this === rfSlider) {
            bert = 1.0 - rf;
            bertSlider.value = bert.toFixed(1);
        } else {
            rf = 1.0 - bert;
            rfSlider.value = rf.toFixed(1);
        }
    }
    
    if (rfValue) rfValue.textContent = rf.toFixed(1);
    if (bertValue) bertValue.textContent = bert.toFixed(1);
    if (rfDisplay) rfDisplay.textContent = rf.toFixed(1);
    if (bertDisplay) bertDisplay.textContent = bert.toFixed(1);
    if (totalSpan) totalSpan.textContent = (rf + bert).toFixed(1);
}

function initNeuralBackground() {
    const container = document.getElementById('neuralBg');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Create particles
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'neural-particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.animationDuration = 15 + Math.random() * 10 + 's';
        container.appendChild(particle);
    }
    
    // Create lines
    for (let i = 0; i < 20; i++) {
        const line = document.createElement('div');
        line.className = 'neural-line';
        line.style.left = Math.random() * 100 + '%';
        line.style.top = Math.random() * 100 + '%';
        line.style.width = Math.random() * 200 + 'px';
        line.style.animationDelay = Math.random() * 10 + 's';
        line.style.animationDuration = 10 + Math.random() * 10 + 's';
        container.appendChild(line);
    }
}

async function handleClassification() {
    console.log('Classification started');
    
    const urlInput = document.getElementById('mlUrlInput');
    const classifyBtn = document.getElementById('mlClassifyBtn');
    const rfWeight = document.getElementById('rfWeight').value;
    const bertWeight = document.getElementById('bertWeight').value;
    
    if (!urlInput || !urlInput.value.trim()) {
        showNotification('Please enter a URL to classify', 'warning');
        return;
    }
    
    const originalText = classifyBtn.innerHTML;
    classifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> CLASSIFYING...';
    classifyBtn.disabled = true;
    
    try {
        const response = await fetch('/api/ml/classify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: urlInput.value.trim(),
                rf_weight: parseFloat(rfWeight),
                bert_weight: parseFloat(bertWeight)
            })
        });
        
        if (!response.ok) {
            throw new Error('Classification failed');
        }
        
        const result = await response.json();
        console.log('Classification result:', result);
        
        updateUI(result);
        showNotification('Classification complete', 'success');
        
    } catch (error) {
        console.error('Classification error:', error);
        showNotification(error.message || 'Classification failed', 'error');
    } finally {
        classifyBtn.innerHTML = originalText;
        classifyBtn.disabled = false;
    }
}

function updateUI(data) {
    // Update URL display
    const urlDisplay = document.getElementById('resultUrl');
    if (urlDisplay) urlDisplay.textContent = data.url;
    
    // Update score
    const scoreEl = document.getElementById('resultScore');
    if (scoreEl) {
        scoreEl.textContent = data.final_score;
        scoreEl.style.color = getScoreColor(data.final_score);
    }
    
    // Update verdict
    const verdictEl = document.getElementById('resultVerdict');
    if (verdictEl) {
        verdictEl.textContent = data.verdict;
        verdictEl.className = `verdict-badge verdict-${data.verdict.toLowerCase()}`;
    }
    
    // Update confidence
    const confidenceEl = document.getElementById('resultConfidence');
    if (confidenceEl) {
        confidenceEl.textContent = `Confidence: ${data.confidence}%`;
    }
    
    // Update progress bar
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        progressFill.style.width = `${data.final_score}%`;
    }
    
    // Update recommendation
    const recommendationEl = document.getElementById('recommendation');
    if (recommendationEl) {
        const isBlock = data.final_score >= 60;
        recommendationEl.textContent = isBlock ? 'BLOCK' : 'ALLOW';
        recommendationEl.className = `recommendation ${isBlock ? 'recommend-block' : 'recommend-allow'}`;
    }
    
    // Update Random Forest
    updateModelResult('rfResult', data.rf.label, getVerdictColor(data.rf.label));
    updateModelScore('rfScore', `${data.rf.score}%`);
    updateProbFill('rfProbFill', data.rf.score);
    
    // Update BERT
    updateModelResult('bertResult', data.bert.label, getVerdictColor(data.bert.label));
    updateModelScore('bertScore', `${data.bert.score}%`);
    updateProbFill('bertProbFill', data.bert.score);
    
    // Update features
    updateFeatureList(data.features);
}

function updateModelResult(id, text, color) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = text;
        el.style.color = color;
    }
}

function updateModelScore(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function updateProbFill(id, percent) {
    const el = document.getElementById(id);
    if (el) el.style.width = `${percent}%`;
}

function updateFeatureList(features) {
    const container = document.getElementById('featureList');
    if (!container || !features) return;
    
    container.innerHTML = '';
    features.forEach(feature => {
        const card = document.createElement('div');
        card.className = 'feature-card';
        card.innerHTML = `
            <div class="feature-title">${escapeHtml(feature)}</div>
            <div class="feature-impact">●</div>
        `;
        container.appendChild(card);
    });
}

function getScoreColor(score) {
    if (score < 30) return '#00ffd0';
    if (score < 60) return '#ffaa00';
    return '#ff4d6d';
}

function getVerdictColor(label) {
    const l = label.toLowerCase();
    if (l.includes('legitimate')) return '#00ffd0';
    if (l.includes('phishing')) return '#ff4d6d';
    return '#ffaa00';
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