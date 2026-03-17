// ========================================
// PhishGuard - Model Management
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Model Management JS loaded');
    initModelManagement();
});

function initModelManagement() {
    // Get buttons
    const submitBtn = document.getElementById('submitFeedbackBtn');
    const retrainBtn = document.getElementById('retrainBtn');
    
    // Add event listeners
    if (submitBtn) {
        submitBtn.addEventListener('click', submitFeedback);
    }
    
    if (retrainBtn) {
        retrainBtn.addEventListener('click', retrainModel);
    }
    
    // Load initial data
    loadVersionHistory();
    loadFeedbackQueue();
    loadStats();
}

// ========================================
// Submit Feedback
// ========================================

async function submitFeedback() {
    console.log('Submitting feedback...');
    
    const urlInput = document.getElementById('feedbackUrl');
    const labelSelect = document.getElementById('feedbackLabel');
    const submitBtn = document.getElementById('submitFeedbackBtn');
    
    if (!urlInput || !urlInput.value.trim()) {
        showNotification('Please enter a URL or scan ID', 'warning');
        return;
    }
    
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SUBMITTING...';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch('/api/model/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: urlInput.value.trim(),
                label: labelSelect.value
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to submit feedback');
        }
        
        const result = await response.json();
        console.log('Feedback submitted:', result);
        
        // Clear input
        urlInput.value = '';
        
        // Refresh queue and stats
        loadFeedbackQueue();
        loadStats();
        
        showNotification('Feedback submitted successfully', 'success');
        
    } catch (error) {
        console.error('Submit error:', error);
        showNotification(error.message || 'Submission failed', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// ========================================
// Retrain Model
// ========================================

async function retrainModel() {
    console.log('Starting model retraining...');
    
    const retrainBtn = document.getElementById('retrainBtn');
    
    const originalText = retrainBtn.innerHTML;
    retrainBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> RETRAINING...';
    retrainBtn.disabled = true;
    
    try {
        const response = await fetch('/api/model/retrain', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to start retraining');
        }
        
        const result = await response.json();
        console.log('Retrain started:', result);
        
        // Update last retrain time
        const lastRetrain = document.getElementById('lastRetrain');
        if (lastRetrain) {
            lastRetrain.textContent = 'Just now';
        }
        
        // Refresh version history after retrain completes (simulate)
        setTimeout(() => {
            loadVersionHistory();
        }, 3000);
        
        showNotification('Model retraining started', 'success');
        
    } catch (error) {
        console.error('Retrain error:', error);
        showNotification(error.message || 'Retrain failed', 'error');
    } finally {
        retrainBtn.innerHTML = originalText;
        retrainBtn.disabled = false;
    }
}

// ========================================
// Load Version History
// ========================================

async function loadVersionHistory() {
    console.log('Loading version history...');
    
    try {
        const response = await fetch('/api/model/versions');
        if (!response.ok) {
            throw new Error('Failed to load versions');
        }
        
        const data = await response.json();
        console.log('Version history:', data);
        
        updateVersionTable(data);
        
    } catch (error) {
        console.error('Load versions error:', error);
        const tbody = document.getElementById('versionTable');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Failed to load version history</td></tr>';
        }
    }
}

function updateVersionTable(versions) {
    const tbody = document.getElementById('versionTable');
    if (!tbody) return;
    
    if (!versions || versions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No version history available</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    versions.forEach(version => {
        const row = createVersionRow(version);
        tbody.appendChild(row);
    });
}

function createVersionRow(version) {
    const tr = document.createElement('tr');
    
    const statusClass = version.active ? 'active-badge' : 'inactive-badge';
    const statusText = version.active ? 'ACTIVE' : 'INACTIVE';
    
    tr.innerHTML = `
        <td><span class="metric-highlight">${escapeHtml(version.version)}</span></td>
        <td>${escapeHtml(version.accuracy)}%</td>
        <td>${escapeHtml(version.precision)}%</td>
        <td>${escapeHtml(version.recall)}%</td>
        <td>${escapeHtml(version.f1)}%</td>
        <td><span class="${statusClass}">${statusText}</span></td>
    `;
    
    return tr;
}

// ========================================
// Load Feedback Queue
// ========================================

async function loadFeedbackQueue() {
    console.log('Loading feedback queue...');
    
    try {
        const response = await fetch('/api/model/queue');
        if (!response.ok) {
            throw new Error('Failed to load queue');
        }
        
        const data = await response.json();
        console.log('Feedback queue:', data);
        
        updateQueueTable(data);
        
    } catch (error) {
        console.error('Load queue error:', error);
        const tbody = document.getElementById('queueTable');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Failed to load queue</td></tr>';
        }
    }
}

function updateQueueTable(queue) {
    const tbody = document.getElementById('queueTable');
    if (!tbody) return;
    
    if (!queue || queue.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No items in queue</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    queue.slice(0, 5).forEach(item => {
        const row = createQueueRow(item);
        tbody.appendChild(row);
    });
}

function createQueueRow(item) {
    const tr = document.createElement('tr');
    
    let statusClass = '';
    if (item.status === 'pending') statusClass = 'status-pending';
    else if (item.status === 'processing') statusClass = 'status-processing';
    else if (item.status === 'completed') statusClass = 'status-completed';
    
    let labelClass = '';
    if (item.label === 'safe') labelClass = 'status-completed';
    else if (item.label === 'suspicious') labelClass = 'status-pending';
    else if (item.label === 'malicious') labelClass = 'inactive-badge';
    
    tr.innerHTML = `
        <td>#${escapeHtml(item.id)}</td>
        <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(item.url)}</td>
        <td><span class="${labelClass}">${escapeHtml(item.label.toUpperCase())}</span></td>
        <td><span class="${statusClass}">${escapeHtml(item.status.toUpperCase())}</span></td>
        <td>${escapeHtml(item.created)}</td>
    `;
    
    return tr;
}

// ========================================
// Load Stats
// ========================================

async function loadStats() {
    console.log('Loading stats...');
    
    try {
        const response = await fetch('/api/model/stats');
        if (!response.ok) {
            throw new Error('Failed to load stats');
        }
        
        const data = await response.json();
        console.log('Stats:', data);
        
        // Update feedback count
        const feedbackCount = document.getElementById('feedbackCount');
        if (feedbackCount) {
            feedbackCount.textContent = data.feedback_count || 127;
        }
        
        // Update last retrain time
        const lastRetrain = document.getElementById('lastRetrain');
        if (lastRetrain && data.last_retrain) {
            lastRetrain.textContent = data.last_retrain;
        }
        
    } catch (error) {
        console.error('Load stats error:', error);
    }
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
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ff88' : '#3aa0ff'};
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