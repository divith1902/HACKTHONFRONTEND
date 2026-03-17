// ========================================
// PhishGuard - Detection Rules Engine
// Rule analysis system for URL phishing detection
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Detection Rules JS loaded');
    initRuleEngine();
});

function initRuleEngine() {
    const runBtn = document.getElementById('runRulesBtn');
    const urlInput = document.getElementById('ruleUrlInput');
    
    if (runBtn) {
        runBtn.addEventListener('click', runRuleAnalysis);
    }
    
    if (urlInput) {
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                runRuleAnalysis();
            }
        });
    }
    
    // Initialize with default rules
    renderRuleRegistry();
    
    // Run initial analysis on default URL
    setTimeout(() => {
        analyzeRules('https://secure-paypal-verify.com');
    }, 500);
}

// ========================================
// Rule Definitions
// ========================================

const ruleDefinitions = [
    {
        id: 1,
        name: 'URL length > 75',
        severity: 'medium',
        points: 15,
        description: 'URL exceeds typical length threshold',
        condition: (url) => url.length > 75
    },
    {
        id: 2,
        name: 'IP instead of domain',
        severity: 'high',
        points: 25,
        description: 'URL uses IP address instead of domain name',
        condition: (url) => {
            const ipPattern = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/;
            return ipPattern.test(url);
        }
    },
    {
        id: 3,
        name: 'Too many subdomains',
        severity: 'medium',
        points: 12,
        description: 'More than 3 subdomains detected',
        condition: (url) => {
            const domain = url.replace(/^https?:\/\//, '').split('/')[0];
            return (domain.match(/\./g) || []).length > 3;
        }
    },
    {
        id: 4,
        name: 'Suspicious TLD',
        severity: 'high',
        points: 20,
        description: 'Uncommon or suspicious top-level domain',
        condition: (url) => {
            const suspiciousTLDs = ['.xyz', '.top', '.club', '.online', '.site', '.win', '.bid', '.trade'];
            return suspiciousTLDs.some(tld => url.includes(tld));
        }
    },
    {
        id: 5,
        name: 'Excessive special characters',
        severity: 'medium',
        points: 10,
        description: 'More than 5 special characters in URL',
        condition: (url) => {
            const specialChars = url.match(/[^a-zA-Z0-9\/:.-]/g) || [];
            return specialChars.length > 5;
        }
    },
    {
        id: 6,
        name: 'Brand keyword misuse',
        severity: 'high',
        points: 30,
        description: 'Suspicious brand name in domain',
        condition: (url) => {
            const brands = ['paypal', 'apple', 'amazon', 'microsoft', 'google', 'facebook', 'netflix', 'bank'];
            const domain = url.replace(/^https?:\/\//, '').split('/')[0].toLowerCase();
            return brands.some(brand => domain.includes(brand)) && 
                   !domain.endsWith('.com') && 
                   !domain.endsWith('.org');
        }
    },
    {
        id: 7,
        name: '@ symbol in URL',
        severity: 'high',
        points: 25,
        description: '@ symbol used for credential phishing',
        condition: (url) => url.includes('@')
    },
    {
        id: 8,
        name: 'Multiple forward slashes',
        severity: 'low',
        points: 5,
        description: 'Unusual path structure detected',
        condition: (url) => (url.match(/\//g) || []).length > 5
    },
    {
        id: 9,
        name: 'Suspicious keywords',
        severity: 'medium',
        points: 15,
        description: 'Phishing-related keywords detected',
        condition: (url) => {
            const keywords = ['secure', 'login', 'verify', 'account', 'update', 'confirm', 'signin', 'banking'];
            return keywords.some(keyword => url.toLowerCase().includes(keyword));
        }
    },
    {
        id: 10,
        name: 'HTTP instead of HTTPS',
        severity: 'high',
        points: 20,
        description: 'Non-secure connection',
        condition: (url) => url.startsWith('http://') && !url.startsWith('https://')
    },
    {
        id: 11,
        name: 'Numeric domain',
        severity: 'medium',
        points: 12,
        description: 'Domain consists mainly of numbers',
        condition: (url) => {
            const domain = url.replace(/^https?:\/\//, '').split('/')[0].split('.')[0];
            return domain.match(/^\d+$/) !== null;
        }
    },
    {
        id: 12,
        name: 'Unusual port number',
        severity: 'medium',
        points: 15,
        description: 'Non-standard port specified',
        condition: (url) => {
            const portMatch = url.match(/:(\d+)/);
            if (portMatch) {
                const port = parseInt(portMatch[1]);
                return ![80, 443, 8080, 8443].includes(port);
            }
            return false;
        }
    }
];

// ========================================
// Main Analysis Function
// ========================================

async function runRuleAnalysis() {
    console.log('Rule analysis started');
    
    const urlInput = document.getElementById('ruleUrlInput');
    const runBtn = document.getElementById('runRulesBtn');
    
    if (!urlInput || !urlInput.value.trim()) {
        showNotification('Please enter a URL to analyze', 'warning');
        return;
    }
    
    const url = urlInput.value.trim();
    
    // Add scanning animation
    runBtn.classList.add('scanning');
    runBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>SCANNING...</span><div class="btn-glow"></div>';
    
    try {
        // Simulate API call (replace with actual backend)
        const result = await simulateRuleAnalysis(url);
        
        // Update UI with results
        updateTriggeredRules(result.triggeredRules);
        updateRiskScore(result.totalScore);
        highlightTriggeredInRegistry(result.triggeredRuleIds);
        
        showNotification(`Analysis complete - Risk Score: ${result.totalScore}`, 'success');
        
    } catch (error) {
        console.error('Rule analysis failed:', error);
        showNotification('Analysis failed', 'error');
    } finally {
        // Remove scanning animation
        runBtn.classList.remove('scanning');
        runBtn.innerHTML = '<i class="fas fa-play"></i><span>RUN RULES</span><div class="btn-glow"></div>';
    }
}

// ========================================
// Rule Analysis Logic
// ========================================

function analyzeRules(url) {
    console.log('Analyzing URL:', url);
    
    const triggeredRules = [];
    let totalScore = 0;
    
    ruleDefinitions.forEach(rule => {
        try {
            if (rule.condition(url)) {
                triggeredRules.push({
                    id: rule.id,
                    name: rule.name,
                    severity: rule.severity,
                    points: rule.points,
                    description: rule.description
                });
                totalScore += rule.points;
            }
        } catch (error) {
            console.error(`Error evaluating rule ${rule.name}:`, error);
        }
    });
    
    // Cap score at 100
    totalScore = Math.min(totalScore, 100);
    
    return {
        triggeredRules,
        triggeredRuleIds: triggeredRules.map(r => r.id),
        totalScore
    };
}

// Simulate API call (replace with actual fetch to backend)
function simulateRuleAnalysis(url) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const result = analyzeRules(url);
            resolve(result);
        }, 1500); // Simulate network delay
    });
}

// ========================================
// UI Update Functions
// ========================================

function updateTriggeredRules(rules) {
    const triggeredList = document.getElementById('triggeredList');
    const triggeredCount = document.getElementById('triggeredCount');
    
    if (!triggeredList) return;
    
    triggeredList.innerHTML = '';
    
    if (rules.length === 0) {
        triggeredList.innerHTML = '<div class="triggered-rule" style="justify-content: center; border-color: var(--neon-cyan);">No rules triggered</div>';
        if (triggeredCount) triggeredCount.textContent = '0';
        return;
    }
    
    rules.forEach(rule => {
        const ruleEl = createTriggeredRuleElement(rule);
        triggeredList.appendChild(ruleEl);
    });
    
    if (triggeredCount) triggeredCount.textContent = rules.length;
}

function createTriggeredRuleElement(rule) {
    const div = document.createElement('div');
    div.className = 'triggered-rule';
    
    const severityClass = `severity-${rule.severity}`;
    
    div.innerHTML = `
        <div class="rule-icon">
            <i class="fas fa-bolt"></i>
        </div>
        <div class="rule-details">
            <div class="rule-name-row">
                <span class="rule-name">${escapeHtml(rule.name)}</span>
                <span class="severity-badge ${severityClass}">${rule.severity.toUpperCase()}</span>
                <span class="rule-points">+${rule.points} pts</span>
            </div>
            <div class="rule-desc">${escapeHtml(rule.description)}</div>
        </div>
    `;
    
    return div;
}

function updateRiskScore(score) {
    const scoreEl = document.getElementById('riskScore');
    const circleEl = document.getElementById('riskCircle');
    
    if (!scoreEl || !circleEl) return;
    
    // Update score display
    scoreEl.textContent = score;
    
    // Update circle color based on score
    let color;
    if (score < 30) {
        color = '#00ffb3'; // green
    } else if (score < 60) {
        color = '#ffd966'; // yellow
    } else {
        color = '#ff3b3b'; // red
    }
    
    // Update circle stroke
    circleEl.style.stroke = color;
    scoreEl.style.color = color;
    
    // Update circle progress
    const circumference = 2 * Math.PI * 80;
    const offset = circumference - (score / 100) * circumference;
    circleEl.style.strokeDasharray = circumference;
    circleEl.style.strokeDashoffset = offset;
}

function renderRuleRegistry() {
    const registryList = document.getElementById('registryList');
    const totalRules = document.getElementById('totalRules');
    
    if (!registryList) return;
    
    registryList.innerHTML = '';
    
    ruleDefinitions.forEach(rule => {
        const ruleEl = createRegistryRuleElement(rule);
        registryList.appendChild(ruleEl);
    });
    
    if (totalRules) {
        totalRules.textContent = `${ruleDefinitions.length} rules`;
    }
}

function createRegistryRuleElement(rule) {
    const div = document.createElement('div');
    div.className = 'registry-item';
    div.id = `rule-${rule.id}`;
    
    const severityClass = `severity-${rule.severity}`;
    
    div.innerHTML = `
        <div class="registry-icon">
            <i class="fas fa-shield-alt"></i>
        </div>
        <div class="registry-info">
            <div class="registry-name-row">
                <span class="registry-name">${escapeHtml(rule.name)}</span>
                <span class="severity-badge ${severityClass}">${rule.severity.toUpperCase()}</span>
                <span class="registry-points">${rule.points} pts</span>
            </div>
            <div class="registry-desc">${escapeHtml(rule.description)}</div>
        </div>
    `;
    
    return div;
}

function highlightTriggeredInRegistry(triggeredIds) {
    // Reset all rules
    document.querySelectorAll('.registry-item').forEach(item => {
        item.classList.remove('triggered');
    });
    
    // Highlight triggered rules
    triggeredIds.forEach(id => {
        const ruleEl = document.getElementById(`rule-${id}`);
        if (ruleEl) {
            ruleEl.classList.add('triggered');
        }
    });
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
    
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: rgba(18, 12, 28, 0.9);
        backdrop-filter: blur(10px);
        border: 1px solid ${type === 'error' ? '#ff3b3b' : type === 'success' ? '#00ffb3' : '#00f0ff'};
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

// Add CSS animations for toast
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