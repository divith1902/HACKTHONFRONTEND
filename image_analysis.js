// ========================================
// PhishGuard - Image Analysis Module
// Dynamic Steganography Detection
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Image Analysis JS loaded');
    initImageAnalysis();
});

function initImageAnalysis() {
    const scanBtn = document.getElementById('imageScanBtn');
    const fileInput = document.getElementById('imageFileInput');
    const dropZone = document.getElementById('stegoDropZone');
    const browseBtn = document.getElementById('imageBrowseBtn');
    const imagePreview = document.getElementById('imagePreview');
    const imageThumb = document.getElementById('imageThumbnail');
    const imageName = document.getElementById('imageName');
    const imageSize = document.getElementById('imageSize');
    const removeBtn = document.getElementById('removeImage');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', handleImageAnalysis);
    }
    
    // Initialize file upload
    initFileUpload(dropZone, fileInput, browseBtn, imagePreview, imageThumb, imageName, imageSize, removeBtn);
    
    // Initialize background particles
    initBackgroundParticles();
}

// ========================================
// File Upload Support
// ========================================
function initFileUpload(dropZone, fileInput, browseBtn, imagePreview, imageThumb, imageName, imageSize, removeBtn) {
    if (!dropZone || !fileInput) return;

    if (browseBtn) {
        browseBtn.addEventListener('click', () => fileInput.click());
    }

    fileInput.addEventListener('change', handleImageSelect);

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
            handleImageSelect();
        }
    });

    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            fileInput.value = '';
            if (imagePreview) imagePreview.style.display = 'none';
        });
    }
}

function handleImageSelect() {
    const fileInput = document.getElementById('imageFileInput');
    const imagePreview = document.getElementById('imagePreview');
    const imageName = document.getElementById('imageName');
    const imageSize = document.getElementById('imageSize');
    const imageThumb = document.getElementById('imageThumbnail');

    if (!fileInput || !fileInput.files.length) return;

    const file = fileInput.files[0];
    const validTypes = ['image/png', 'image/jpeg', 'image/bmp'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    // Validate file type
    if (!validTypes.includes(file.type) && !['.png', '.jpg', '.jpeg', '.bmp'].includes(fileExt)) {
        showNotification('Please upload a valid image (PNG, JPG, JPEG, BMP)', 'error');
        fileInput.value = '';
        return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size exceeds 10MB limit', 'error');
        fileInput.value = '';
        return;
    }

    // Show preview
    if (imagePreview) {
        imagePreview.style.display = 'flex';
    }
    
    if (imageName) {
        imageName.innerHTML = `<i class="fas fa-image"></i> ${escapeHtml(file.name)}`;
    }
    
    if (imageSize) {
        imageSize.textContent = `Size: ${(file.size / 1024).toFixed(2)} KB`;
    }

    // Generate thumbnail
    if (imageThumb) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imageThumb.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

// ========================================
// Background Particles
// ========================================
function initBackgroundParticles() {
    const container = document.querySelector('.decoding-bg');
    if (!container) return;

    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'decoding-particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.animationDuration = 15 + Math.random() * 10 + 's';
        particle.style.background = `hsl(${Math.random() * 360}, 100%, 50%)`;
        container.appendChild(particle);
    }
}

// ========================================
// Handle Image Analysis
// ========================================
async function handleImageAnalysis() {
    console.log('Image analysis started');
    
    const fileInput = document.getElementById('imageFileInput');
    const scanBtn = document.getElementById('imageScanBtn');
    
    if (!fileInput || !fileInput.files.length) {
        showNotification('Please select an image to analyze', 'warning');
        return;
    }

    const file = fileInput.files[0];
    
    // Show loading state
    const originalText = scanBtn.innerHTML;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ANALYZING...';
    scanBtn.disabled = true;

    try {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch('/api/scan/image', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Image analysis failed');
        }

        const result = await response.json();
        console.log('Image analysis result:', result);

        // Update UI with results
        updateImageResults(result);

        showNotification('Image analysis completed', 'success');

    } catch (error) {
        console.error('Image analysis failed:', error);
        showNotification(error.message || 'Analysis failed', 'error');
    } finally {
        // Restore button state
        scanBtn.innerHTML = originalText;
        scanBtn.disabled = false;
    }
}

// ========================================
// Update UI with Results
// ========================================
function updateImageResults(data) {
    console.log('Updating image results:', data);
    
    // Update Risk Score
    const riskScore = document.getElementById('imageRiskScore');
    const riskProgress = document.getElementById('riskProgressFill');
    const riskCard = document.getElementById('riskCard');
    
    if (riskScore) {
        const score = data.risk_score || 0;
        riskScore.textContent = score + '%';
        
        // Update progress bar
        if (riskProgress) {
            riskProgress.style.width = score + '%';
        }
        
        // Update color based on score
        if (score >= 70) {
            riskScore.style.color = '#ff4d6d';
            if (riskCard) riskCard.className = 'result-card card-risk';
        } else if (score >= 40) {
            riskScore.style.color = '#ffaa00';
        } else {
            riskScore.style.color = '#00ffd0';
        }
    }
    
    // Update Attack Vectors
    const attackContainer = document.getElementById('imageAttackVectors');
    const attackCard = document.getElementById('attackCard');
    
    if (attackContainer) {
        attackContainer.innerHTML = '';
        
        const vectors = data.attack_vectors || [];
        
        if (vectors.length === 0) {
            const emptyItem = document.createElement('div');
            emptyItem.className = 'vector-item';
            emptyItem.innerHTML = '<span class="vector-text">No attack vectors detected</span>';
            attackContainer.appendChild(emptyItem);
        } else {
            let hasCritical = false;
            
            vectors.forEach(vector => {
                const vectorItem = document.createElement('div');
                
                // Determine severity and icon
                let severity = 'warning';
                let icon = 'fa-bug';
                const vectorLower = vector.toLowerCase();
                
                if (vectorLower.includes('hidden') || vectorLower.includes('secret')) {
                    severity = 'critical';
                    icon = 'fa-skull';
                    hasCritical = true;
                } else if (vectorLower.includes('suspicious') || vectorLower.includes('pattern')) {
                    severity = 'warning';
                    icon = 'fa-exclamation-triangle';
                } else {
                    icon = 'fa-flag';
                }
                
                vectorItem.className = `vector-item ${severity}`;
                vectorItem.innerHTML = `
                    <i class="fas ${icon} vector-icon ${severity}"></i>
                    <span class="vector-text">${escapeHtml(vector)}</span>
                    <span class="vector-badge ${severity}">DETECTED</span>
                `;
                attackContainer.appendChild(vectorItem);
            });
            
            // Update attack card color
            if (attackCard) {
                if (hasCritical) {
                    attackCard.className = 'result-card card-attack';
                }
            }
        }
    }
    
    // Update AI Analysis
    const aiContainer = document.getElementById('imageAIAnalysis');
    const aiCard = document.getElementById('aiCard');
    
    if (aiContainer && data.ai_analysis) {
        aiContainer.innerHTML = '';
        
        // Split analysis into paragraphs if it's a string
        const analysisText = data.ai_analysis;
        if (typeof analysisText === 'string') {
            const sentences = analysisText.split('. ').filter(s => s.trim().length > 0);
            sentences.forEach(sentence => {
                const p = document.createElement('p');
                p.innerHTML = `<span class="analysis-tag">DETECTION</span> ${escapeHtml(sentence)}${sentence.endsWith('.') ? '' : '.'}`;
                aiContainer.appendChild(p);
            });
        } else {
            const p = document.createElement('p');
            p.innerHTML = `<span class="analysis-tag">INFO</span> ${escapeHtml(analysisText)}`;
            aiContainer.appendChild(p);
        }
    }
    
    // Update Hidden Text
    const hiddenContainer = document.getElementById('hiddenTextOutput');
    if (hiddenContainer) {
        hiddenContainer.innerHTML = '';
        
        const hiddenText = data.hidden_text || 'No hidden data found';
        
        // Split into multiple lines if it's long
        const lines = hiddenText.split('\n').filter(l => l.trim().length > 0);
        
        if (lines.length === 0) {
            const lineDiv = document.createElement('div');
            lineDiv.className = 'data-line';
            lineDiv.innerHTML = `
                <span class="data-key">hidden_message</span>
                <span class="data-equals">=</span>
                <span class="data-value">"—"</span>
            `;
            hiddenContainer.appendChild(lineDiv);
        } else {
            lines.forEach((line, index) => {
                const lineDiv = document.createElement('div');
                lineDiv.className = 'data-line';
                
                // Try to parse key=value format
                if (line.includes('=')) {
                    const parts = line.split('=');
                    const key = parts[0].trim();
                    const value = parts.slice(1).join('=').trim();
                    lineDiv.innerHTML = `
                        <span class="data-key">${escapeHtml(key)}</span>
                        <span class="data-equals">=</span>
                        <span class="data-value">"${escapeHtml(value)}"</span>
                    `;
                } else {
                    lineDiv.innerHTML = `
                        <span class="data-key">message_${index + 1}</span>
                        <span class="data-equals">=</span>
                        <span class="data-value">"${escapeHtml(line)}"</span>
                    `;
                }
                
                // Add animation delay
                lineDiv.style.animationDelay = (index * 0.2) + 's';
                hiddenContainer.appendChild(lineDiv);
            });
        }
        
        // Add cursor at the end
        const cursor = document.createElement('span');
        cursor.className = 'cursor';
        hiddenContainer.appendChild(cursor);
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