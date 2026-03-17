// ========================================
// PhishGuard - Email Scan Module
// Dynamic Email Phishing Detection
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Email Scan JS loaded');
    initEmailScanner();
});

function initEmailScanner() {
    // Get elements
    const scanBtn = document.getElementById('emailScanBtn');
    const emailFileInput = document.getElementById('emailFileInput');
    const emailIdInput = document.getElementById('emailIdInput');
    const emailContentInput = document.getElementById('emailContentInput');
    const browseBtn = document.getElementById('browseBtn');
    const dropZone = document.getElementById('dropZone');
    
    // Initialize tab switching
    initTabs();
    
    // Initialize file upload
    initFileUpload(dropZone, emailFileInput, browseBtn);
    
    // Add scan button listener
    if (scanBtn) {
        scanBtn.addEventListener('click', handleEmailScan);
    }
    
    // Add enter key support for email content (optional)
    if (emailContentInput) {
        emailContentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                handleEmailScan();
            }
        });
    }
}

// ========================================
// Tab Switching
// ========================================
function initTabs() {
    const tabs = document.querySelectorAll('.cyber-tab');
    const panes = document.querySelectorAll('.tab-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs and panes
            tabs.forEach(t => t.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));

            // Add active class to clicked tab
            this.classList.add('active');

            // Show corresponding pane
            const tabId = this.getAttribute('data-tab');
            const targetPane = document.getElementById(`tab-${tabId}`);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });
}

// ========================================
// File Upload Handling
// ========================================
function initFileUpload(dropZone, fileInput, browseBtn) {
    if (!dropZone || !fileInput) return;

    // Browse button click
    if (browseBtn) {
        browseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            fileInput.click();
        });
    }

    // File input change
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            handleFileSelect(this.files[0]);
        }
    });

    // Drag & drop events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            // Validate file type
            if (file.name.endsWith('.eml') || file.type === 'message/rfc822') {
                fileInput.files = files;
                handleFileSelect(file);
            } else {
                showNotification('Please upload a valid .eml file', 'error');
            }
        }
    });
}

function handleFileSelect(file) {
    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size exceeds 10MB limit', 'error');
        document.getElementById('emailFileInput').value = '';
        return;
    }

    // Show file preview
    const filePreview = document.getElementById('filePreview');
    const fileName = document.getElementById('fileName');
    
    if (filePreview && fileName) {
        filePreview.style.display = 'block';
        fileName.innerHTML = `
            <i class="fas fa-file"></i> 
            ${escapeHtml(file.name)} (${(file.size / 1024).toFixed(2)} KB)
        `;
    }
}

// ========================================
// Handle Email Scan
// ========================================
async function handleEmailScan() {
    console.log('Email scan started');
    
    const scanBtn = document.getElementById('emailScanBtn');
    const emailFileInput = document.getElementById('emailFileInput');
    const emailIdInput = document.getElementById('emailIdInput');
    const emailContentInput = document.getElementById('emailContentInput');
    const activeTab = document.querySelector('.tab-pane.active');
    
    if (!activeTab) {
        showNotification('No active tab found', 'error');
        return;
    }

    // Prepare request data based on active tab
    let requestData = {};
    let formData = null;
    let isFileUpload = false;
    
    if (activeTab.id === 'tab-upload') {
        // File upload mode
        if (!emailFileInput || !emailFileInput.files.length) {
            showNotification('Please select a file to scan', 'warning');
            return;
        }
        
        isFileUpload = true;
        formData = new FormData();
        formData.append('email_file', emailFileInput.files[0]);
        formData.append('type', 'file');
        
    } else {
        // Paste mode
        if (!emailIdInput || !emailIdInput.value.trim()) {
            showNotification('Please enter a target email address', 'warning');
            return;
        }
        
        if (!emailContentInput || !emailContentInput.value.trim()) {
            showNotification('Please enter email content', 'warning');
            return;
        }
        
        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailIdInput.value.trim())) {
            showNotification('Please enter a valid email address', 'warning');
            return;
        }
        
        requestData = {
            email_id: emailIdInput.value.trim(),
            email_content: emailContentInput.value.trim()
        };
    }
    
    // Show loading state
    const originalText = scanBtn.innerHTML;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SCANNING...';
    scanBtn.disabled = true;
    
    try {
        let response;
        
        if (isFileUpload) {
            // File upload request
            response = await fetch('/api/scan/email', {
                method: 'POST',
                body: formData
            });
        } else {
            // JSON request
            response = await fetch('/api/scan/email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });
        }
        
        if (!response.ok) {
            throw new Error('Scan failed');
        }
        
        const result = await response.json();
        console.log('Scan result:', result);
        
        // Update UI with results
        updateEmailResults(result);
        
        showNotification('Scan completed successfully', 'success');
        
        // Clear inputs after successful scan
        if (emailFileInput) emailFileInput.value = '';
        if (emailIdInput) emailIdInput.value = '';
        if (emailContentInput) emailContentInput.value = '';
        
        // Hide file preview
        const filePreview = document.getElementById('filePreview');
        if (filePreview) filePreview.style.display = 'none';
        
    } catch (error) {
        console.error('Email scan error:', error);
        showNotification(error.message || 'Scan failed', 'error');
    } finally {
        // Restore button state
        scanBtn.innerHTML = originalText;
        scanBtn.disabled = false;
    }
}

// ========================================
// Update UI with Results
// ========================================
function updateEmailResults(data) {
    console.log('Updating email results:', data);
    
    // Update risk score
    const riskElement = document.getElementById('emailRisk');
    if (riskElement) {
        const riskScore = data.risk_score || 0;
        riskElement.textContent = riskScore;
        
        // Update color based on risk score
        if (riskScore >= 70) {
            riskElement.style.color = '#ff4d6d';
            riskElement.className = 'card-value risk-critical';
        } else if (riskScore >= 40) {
            riskElement.style.color = '#ffaa00';
            riskElement.className = 'card-value risk-high';
        } else {
            riskElement.style.color = '#00ffd0';
            riskElement.className = 'card-value risk-low';
        }
    }
    
    // Update verdict
    const verdictElement = document.getElementById('emailVerdict');
    if (verdictElement) {
        const verdict = data.verdict || 'UNKNOWN';
        verdictElement.textContent = verdict;
        
        // Update verdict badge style
        verdictElement.className = 'verdict-badge-large';
        if (verdict.toLowerCase().includes('malicious') || verdict.toLowerCase().includes('phish')) {
            verdictElement.classList.add('verdict-malicious');
        } else if (verdict.toLowerCase().includes('suspicious')) {
            verdictElement.classList.add('verdict-suspicious');
        } else if (verdict.toLowerCase().includes('safe')) {
            verdictElement.classList.add('verdict-safe');
        } else {
            verdictElement.classList.add('verdict-suspicious');
        }
    }
    
    // Update risk flags
    const flagsContainer = document.getElementById('emailFlags');
    if (flagsContainer) {
        flagsContainer.innerHTML = '';
        
        const indicators = data.indicators || data.flags || [
            'Suspicious sender domain',
            'Phishing URL detected'
        ];
        
        indicators.forEach(flag => {
            const flagText = typeof flag === 'string' ? flag : (flag.text || flag.description || 'Unknown flag');
            const flagElement = createFlagElement(flagText);
            flagsContainer.appendChild(flagElement);
        });
    }
}

function createFlagElement(text) {
    const div = document.createElement('div');
    div.className = 'flag-item';
    
    // Determine icon based on text content
    let icon = 'fa-flag';
    if (text.toLowerCase().includes('url') || text.toLowerCase().includes('link')) {
        icon = 'fa-link';
    } else if (text.toLowerCase().includes('sender') || text.toLowerCase().includes('domain')) {
        icon = 'fa-envelope';
    } else if (text.toLowerCase().includes('phish')) {
        icon = 'fa-fish';
    } else if (text.toLowerCase().includes('attachment')) {
        icon = 'fa-paperclip';
    }
    
    div.innerHTML = `
        <i class="fas ${icon} flag-icon"></i>
        <span class="flag-text">${escapeHtml(text)}</span>
        <span class="flag-badge">DETECTED</span>
    `;
    return div;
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
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#8a2be2'};
        border-radius: 12px;
        color: #fff;
        font-family: 'JetBrains Mono', monospace;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
        animation: slideIn 0.3s ease;
    `;
    
    toast.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}" style="margin-right: 10px; color: ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#8a2be2'};"></i>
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