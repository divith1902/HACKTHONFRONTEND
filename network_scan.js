// ========================================
// PhishGuard - Attachment Scanner Module
// Dynamic Malware Analysis for File Attachments
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Attachment Scanner JS loaded');
    initAttachmentScanner();
});

function initAttachmentScanner() {
    const scanBtn = document.getElementById('attachmentScanBtn');
    const fileInput = document.getElementById('attachmentFileInput');
    const dropZone = document.getElementById('attachmentDropZone');
    const browseBtn = document.getElementById('attachmentBrowseBtn');
    const filePreview = document.getElementById('attachmentFilePreview');
    const removeBtn = document.getElementById('removeFile');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', handleAttachmentScan);
    }
    
    // Initialize file upload
    initFileUpload(dropZone, fileInput, browseBtn, filePreview, removeBtn);
}

// ========================================
// File Upload Handling
// ========================================
function initFileUpload(dropZone, fileInput, browseBtn, filePreview, removeBtn) {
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
            const validTypes = ['.exe', '.zip', '.pdf', '.docx', '.js'];
            const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
            
            if (validTypes.includes(fileExt)) {
                fileInput.files = files;
                handleFileSelect(file);
            } else {
                showNotification('Invalid file type. Please upload: .exe, .zip, .pdf, .docx, .js', 'error');
            }
        }
    });

    // Remove file
    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            fileInput.value = '';
            if (filePreview) filePreview.style.display = 'none';
        });
    }
}

function handleFileSelect(file) {
    const filePreview = document.getElementById('attachmentFilePreview');
    const fileName = document.getElementById('fileName');
    
    if (!filePreview || !fileName) return;
    
    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size exceeds 10MB limit', 'error');
        document.getElementById('attachmentFileInput').value = '';
        return;
    }
    
    filePreview.style.display = 'flex';
    fileName.innerHTML = `<i class="fas fa-file"></i> ${escapeHtml(file.name)} (${(file.size / 1024).toFixed(2)} KB)`;
}

// ========================================
// Handle Attachment Scan
// ========================================
async function handleAttachmentScan() {
    console.log('Attachment scan started');
    
    const fileInput = document.getElementById('attachmentFileInput');
    const scanBtn = document.getElementById('attachmentScanBtn');
    
    if (!fileInput || !fileInput.files.length) {
        showNotification('Please select a file to scan', 'warning');
        return;
    }

    const file = fileInput.files[0];
    
    // Show loading state
    const originalText = scanBtn.innerHTML;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SCANNING...';
    scanBtn.disabled = true;

    try {
        const formData = new FormData();
        formData.append('attachment_file', file);

        const response = await fetch('/api/scan/attachment', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Attachment scan failed');
        }

        const result = await response.json();
        console.log('Attachment scan result:', result);

        // Update UI with results
        updateAttachmentResults(result);

        showNotification('File scan completed', 'success');

    } catch (error) {
        console.error('Attachment scan failed:', error);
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
function updateAttachmentResults(data) {
    console.log('Updating attachment results:', data);
    
    // Update Risk Score
    const riskEl = document.getElementById('attachmentRisk');
    const riskMeterFill = document.getElementById('riskMeterFill');
    const riskCard = document.getElementById('riskCard');
    
    if (riskEl) {
        const riskScore = data.risk_score || 0;
        riskEl.textContent = riskScore;
        
        // Update meter fill width
        if (riskMeterFill) {
            riskMeterFill.style.width = riskScore + '%';
        }
        
        // Update card color based on risk
        if (riskScore >= 70) {
            riskEl.style.color = '#ff4d6d';
            if (riskCard) {
                riskCard.className = 'result-card card-risk-high';
            }
        } else if (riskScore >= 40) {
            riskEl.style.color = '#ffaa00';
            if (riskCard) {
                riskCard.className = 'result-card card-risk-medium';
            }
        } else {
            riskEl.style.color = '#00ffd0';
            if (riskCard) {
                riskCard.className = 'result-card card-risk-low';
            }
        }
    }
    
    // Update Attack Possibility
    const attackEl = document.getElementById('attachmentAttack');
    const attackBarLow = document.getElementById('attackBarLow');
    const attackBarMedium = document.getElementById('attackBarMedium');
    const attackBarHigh = document.getElementById('attackBarHigh');
    const attackCard = document.getElementById('attackCard');
    
    if (attackEl) {
        const attackLevel = data.attack_possibility || 'LOW';
        attackEl.textContent = attackLevel;
        
        // Update bars based on attack level
        if (attackBarLow) attackBarLow.className = 'bar-fill';
        if (attackBarMedium) attackBarMedium.className = 'bar-fill';
        if (attackBarHigh) attackBarHigh.className = 'bar-fill';
        
        if (attackLevel === 'HIGH') {
            attackEl.style.color = '#ff4d6d';
            attackBarLow.classList.add('low');
            attackBarMedium.classList.add('medium');
            attackBarHigh.classList.add('high');
            if (attackCard) {
                attackCard.className = 'result-card card-risk-high';
            }
        } else if (attackLevel === 'MEDIUM') {
            attackEl.style.color = '#ffaa00';
            attackBarLow.classList.add('low');
            attackBarMedium.classList.add('medium');
            if (attackCard) {
                attackCard.className = 'result-card card-risk-medium';
            }
        } else {
            attackEl.style.color = '#00ffd0';
            attackBarLow.classList.add('low');
            if (attackCard) {
                attackCard.className = 'result-card card-risk-low';
            }
        }
    }
    
    // Update Risk Flags
    const flagsContainer = document.getElementById('attachmentFlags');
    const flagsCard = document.getElementById('flagsCard');
    
    if (flagsContainer) {
        flagsContainer.innerHTML = '';
        
        const flags = data.flags || [];
        
        if (flags.length === 0) {
            const flagItem = document.createElement('div');
            flagItem.className = 'flag-item';
            flagItem.innerHTML = '<span class="flag-text">No flags detected</span>';
            flagsContainer.appendChild(flagItem);
        } else {
            // Determine max risk level for card color
            let hasCritical = false;
            let hasWarning = false;
            
            flags.forEach(flag => {
                const flagItem = document.createElement('div');
                flagItem.className = 'flag-item';
                
                // Determine severity
                let severity = 'warning';
                let icon = 'fa-flag';
                
                const flagLower = flag.toLowerCase();
                if (flagLower.includes('malware') || flagLower.includes('virus') || flagLower.includes('trojan')) {
                    severity = 'critical';
                    icon = 'fa-skull';
                    hasCritical = true;
                } else if (flagLower.includes('macro') || flagLower.includes('suspicious')) {
                    severity = 'warning';
                    icon = 'fa-exclamation-triangle';
                    hasWarning = true;
                } else {
                    icon = 'fa-info-circle';
                }
                
                flagItem.classList.add(severity);
                flagItem.innerHTML = `
                    <i class="fas ${icon} flag-icon ${severity}"></i>
                    <span class="flag-text">${escapeHtml(flag)}</span>
                    <span class="flag-badge ${severity}">DETECTED</span>
                `;
                flagsContainer.appendChild(flagItem);
            });
            
            // Update flags card color
            if (flagsCard) {
                if (hasCritical) {
                    flagsCard.className = 'result-card card-risk-high';
                } else if (hasWarning) {
                    flagsCard.className = 'result-card card-risk-medium';
                } else {
                    flagsCard.className = 'result-card card-risk-low';
                }
            }
        }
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
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#00ff9c'};
        border-radius: 12px;
        color: #fff;
        font-family: 'JetBrains Mono', monospace;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
        animation: slideIn 0.3s ease;
    `;
    
    toast.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}" style="margin-right: 10px; color: ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#00ff9c'};"></i>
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