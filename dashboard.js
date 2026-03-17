// ========================================
// PhishGuard - Dynamic Dashboard
// Handles scan functionality and UI updates
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Dynamic Dashboard JS loaded');
    initDashboard();
});

function initDashboard() {
    const scanBtn = document.getElementById('scanBtn');
    const scanInput = document.getElementById('scanInput');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', handleScan);
    }
    
    if (scanInput) {
        scanInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleScan();
            }
        });
    }
}

async function handleScan() {
    console.log('Scan initiated');
    
    const scanBtn = document.getElementById('scanBtn');
    const originalText = scanBtn.innerHTML;
    
    // Show scanning state
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SCANNING...';
    scanBtn.disabled = true;
    
    try {
        const formData = new FormData();
        
        // Get input values
        const scanInput = document.getElementById('scanInput');
        const fileInput = document.getElementById('fileInput');
        const imageInput = document.getElementById('imageInput');
        
        // Determine scan type and prepare data
        if (fileInput && fileInput.files.length > 0) {
            formData.append('file', fileInput.files[0]);
            formData.append('type', 'file');
        } else if (imageInput && imageInput.files.length > 0) {
            formData.append('image', imageInput.files[0]);
            formData.append('type', 'image');
        } else if (scanInput && scanInput.value.trim()) {
            formData.append('url', scanInput.value.trim());
            formData.append('type', 'url');
        } else {
            throw new Error('Please enter a URL or select a file to scan');
        }
        
        // Send to backend
        const response = await fetch('/api/scan', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('Scan failed');
        }
        
        const result = await response.json();
        console.log('Scan result:', result);
        
        // Update UI with results
        updateDashboard(result);
        
    } catch (error) {
        console.error('Scan error:', error);
        alert(error.message || 'Scan failed');
    } finally {
        // Restore button state
        scanBtn.innerHTML = originalText;
        scanBtn.disabled = false;
    }
}

function updateDashboard(data) {
    // Update top stat cards
    updateElement('totalScans', formatNumber(data.total));
    updateElement('maliciousCount', formatNumber(data.malicious));
    updateElement('suspiciousCount', formatNumber(data.suspicious));
    updateElement('safeCount', formatNumber(data.safe));
    updateElement('aiCount', formatNumber(data.ai));
    
    // Update bottom cards
    updateElement('domainAge', data.domain_age);
    updateElement('sslStatus', data.ssl, 'rating-good');
    updateElement('riskScore', data.risk);
    updateElement('securityRating', data.security, 'rating-good');
}

function updateElement(id, value, className = null) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
        if (className) {
            element.className = className;
        }
    }
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}