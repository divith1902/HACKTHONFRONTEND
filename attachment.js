// ========================================
// PhishGuard - Attachment Scanner Module
// Malware Analysis for File Attachments
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Attachment JS loaded');
    initAttachmentScanner();
});

function initAttachmentScanner() {
    const scanButton = document.getElementById('attachmentScanBtn');
    if (scanButton) {
        console.log('Attachment scan button found');
        scanButton.addEventListener('click', handleAttachmentScan);
    } else {
        console.error('Attachment scan button not found');
    }
    
    initFileUpload();
}

// ========================================
// Handle Attachment Scan
// ========================================
async function handleAttachmentScan(event) {
    event?.preventDefault();
    console.log('Attachment scan started');
    
    const fileInput = document.getElementById('fileInput');
    const button = document.getElementById('attachmentScanBtn');
    
    if (!fileInput || !fileInput.files.length) {
        showToast('Please select a file to scan', 'warning');
        return;
    }

    const originalText = button.innerHTML;

    try {
        setLoading(button, true);

        const formData = new FormData();
        formData.append('attachment_file', fileInput.files[0]);

        const response = await fetch('/api/attachment-scan', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Attachment scan failed');
        }

        const result = await response.json();
        console.log('Attachment scan result:', result);

        if (result.status === 'success') {
            updateAttachmentResults(result.data || {});
            showToast('File scan completed', 'success');
        } else {
            throw new Error(result.message || 'Scan failed');
        }

    } catch (error) {
        console.error('Attachment scan failed:', error);
        showToast(error.message || 'Scan failed', 'error');
    } finally {
        setLoading(button, false, originalText);
    }
}

// ========================================
// Update Results UI
// ========================================
function updateAttachmentResults(data) {
    console.log('Updating attachment results:', data);
    
    updateRiskScore(data.risk);
    updateRiskFlags(data.flags);
    updateProbability(data.probability);
}

function updateRiskScore(risk) {
    const riskLevel = risk?.level || 'MEDIUM';
    const score = risk?.score || 65;
    
    // Update risk score
    const riskElement = document.getElementById('attRisk');
    if (riskElement) {
        riskElement.textContent = riskLevel;
    }
    
    // Update progress bar
    const meterFill = document.querySelector('.meter-fill');
    if (meterFill) {
        meterFill.style.width = `${score}%`;
    }
    
    // Update percentage
    const percentElement = document.querySelector('.risk-percentage');
    if (percentElement) {
        percentElement.textContent = `${score}%`;
        percentElement.style.color = getRiskColor(score);
    }
}

function updateRiskFlags(flags) {
    const container = document.getElementById('attFlags');
    if (!container) return;

    container.innerHTML = '';
    
    if (flags && flags.length) {
        flags.forEach(flag => {
            const item = createFlagItem(flag);
            container.appendChild(item);
        });
    } else {
        container.innerHTML = '<div class="vector-item">No flags detected</div>';
    }
}

function createFlagItem(flag) {
    const div = document.createElement('div');
    div.className = `vector-item ${flag.severity || 'warning'}`;
    div.innerHTML = `
        <i class="fas fa-${flag.icon || 'bug'} vector-icon ${flag.severity || ''}"></i>
        <span class="vector-text">${escapeHtml(flag.text)}</span>
        <span class="vector-badge ${flag.severity || ''}">${escapeHtml(flag.badge || 'DETECTED')}</span>
    `;
    return div;
}

function updateProbability(probability) {
    const level = probability?.level || 'MEDIUM';
    const bars = document.querySelectorAll('.bar-fill');
    
    if (bars.length >= 3) {
        bars.forEach(bar => {
            bar.className = 'bar-fill';
            bar.style.width = '0%';
        });
        
        if (level === 'LOW') {
            bars[0].classList.add('low');
            bars[0].style.width = '30%';
        } else if (level === 'MEDIUM') {
            bars[0].classList.add('low');
            bars[0].style.width = '30%';
            bars[1].classList.add('medium');
            bars[1].style.width = '60%';
        } else {
            bars[0].classList.add('low');
            bars[0].style.width = '30%';
            bars[1].classList.add('medium');
            bars[1].style.width = '60%';
            bars[2].classList.add('high');
            bars[2].style.width = '90%';
        }
    }
    
    const attackLevel = document.querySelector('.attack-level');
    if (attackLevel) {
        attackLevel.textContent = level;
        attackLevel.style.color = getRiskColor(probability?.score || 65);
    }
}

// ========================================
// File Upload Support
// ========================================
function initFileUpload() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const filePreview = document.getElementById('filePreview');
    const removeFile = document.getElementById('removeFile');

    if (!dropZone || !fileInput) return;

    if (browseBtn) {
        browseBtn.addEventListener('click', () => fileInput.click());
    }

    fileInput.addEventListener('change', handleFileSelect);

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
        if (files.length) {
            fileInput.files = files;
            handleFileSelect();
        }
    });

    if (removeFile) {
        removeFile.addEventListener('click', () => {
            fileInput.value = '';
            if (filePreview) filePreview.style.display = 'none';
        });
    }
}

function handleFileSelect() {
    const fileInput = document.getElementById('fileInput');
    const filePreview = document.getElementById('filePreview');
    const fileName = document.getElementById('fileName');

    if (!fileInput || !fileInput.files.length) return;

    const file = fileInput.files[0];
    const validTypes = ['.exe', '.zip', '.pdf', '.docx', '.js'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    // Validate file type
    if (!validTypes.includes(fileExt)) {
        showToast('Invalid file type. Please upload: .exe, .zip, .pdf, .docx, .js', 'error');
        fileInput.value = '';
        return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
        showToast('File size exceeds 10MB limit', 'error');
        fileInput.value = '';
        return;
    }

    if (filePreview) {
        filePreview.style.display = 'flex';
        if (fileName) {
            fileName.innerHTML = `<i class="fas fa-file"></i> ${escapeHtml(file.name)} (${(file.size / 1024).toFixed(2)} KB)`;
        }
    }
}

// ========================================
// Helper Functions
// ========================================
function getRiskColor(score) {
    const numScore = parseInt(score) || 0;
    if (numScore < 30) return '#00ffd0';
    if (numScore < 70) return '#ffaa00';
    return '#ff4d6d';
}

// ========================================
// Utility Functions
// ========================================
function setLoading(button, isLoading, originalText = '') {
    if (!button) return;
    
    if (isLoading) {
        button.dataset.originalText = originalText;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SCANNING...';
        button.disabled = true;
    } else {
        button.innerHTML = originalText;
        button.disabled = false;
    }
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

function showToast(message, type = 'info') {
    console.log(`${type}: ${message}`);
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${escapeHtml(message)}</span>
    `;
    
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}