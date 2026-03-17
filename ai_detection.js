// ========================================
// PhishGuard - AI Detection Module
// Dynamic AI-Generated Content Detection
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('AI Detection JS loaded');
    initAIDetection();
});

function initAIDetection() {
    const scanBtn = document.getElementById('aiScanBtn');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', handleAIAnalysis);
    }
    
    // Initialize tabs
    initTabs();
    
    // Initialize file upload
    initFileUpload();
    
    // Initialize character counter
    initCharCounter();
    
    // Initialize URL fetch button
    initURLFetch();
}

// ========================================
// Tab Switching
// ========================================
function initTabs() {
    const tabs = document.querySelectorAll('.ai-tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabId = tab.dataset.tab;
            document.querySelectorAll('.ai-tab-pane').forEach(pane => {
                pane.classList.remove('active');
            });
            document.getElementById(`tab-${tabId}`)?.classList.add('active');
        });
    });
}

// ========================================
// Character Counter
// ========================================
function initCharCounter() {
    const textarea = document.getElementById('aiTextInput');
    const counter = document.getElementById('charCount');
    
    if (textarea && counter) {
        textarea.addEventListener('input', () => {
            const count = textarea.value.length;
            counter.textContent = count;
            
            if (count > 8000) {
                counter.style.color = '#ff4d6d';
            } else if (count > 6000) {
                counter.style.color = '#ffaa00';
            } else {
                counter.style.color = '#00ffd0';
            }
        });
    }
}

// ========================================
// File Upload Support
// ========================================
function initFileUpload() {
    const dropZone = document.getElementById('aiDropZone');
    const fileInput = document.getElementById('aiFileInput');
    const browseBtn = document.getElementById('aiBrowseBtn');
    const filePreview = document.getElementById('aiFilePreview');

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
}

function handleFileSelect() {
    const fileInput = document.getElementById('aiFileInput');
    const filePreview = document.getElementById('aiFilePreview');

    if (!fileInput || !fileInput.files.length) return;

    const file = fileInput.files[0];
    const validTypes = ['.txt', '.html', '.eml', '.pdf', '.docx'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!validTypes.includes(fileExt)) {
        showNotification('Invalid file type. Please upload: .txt, .html, .eml, .pdf, .docx', 'error');
        fileInput.value = '';
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size exceeds 10MB limit', 'error');
        fileInput.value = '';
        return;
    }

    if (filePreview) {
        filePreview.style.display = 'block';
        filePreview.innerHTML = `
            <i class="fas fa-file"></i> ${escapeHtml(file.name)} (${(file.size / 1024).toFixed(2)} KB)
            <i class="fas fa-times" style="float: right; cursor: pointer; color: #ff4d6d;" onclick="this.parentElement.style.display='none'; document.getElementById('aiFileInput').value=''"></i>
        `;
    }
}

// ========================================
// URL Fetch Button
// ========================================
function initURLFetch() {
    const fetchBtn = document.getElementById('fetchBtn');
    
    if (fetchBtn) {
        fetchBtn.addEventListener('click', async () => {
            const urlInput = document.getElementById('aiUrlInput');
            
            if (!urlInput || !urlInput.value.trim()) {
                showNotification('Please enter a URL', 'warning');
                return;
            }

            const originalText = fetchBtn.innerHTML;
            
            try {
                fetchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> FETCHING...';
                fetchBtn.disabled = true;
                
                // Simulate fetch - in production, this would fetch content from URL
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                // For demo, populate textarea with sample content
                const textarea = document.getElementById('aiTextInput');
                if (textarea) {
                    textarea.value = "This is sample content fetched from the URL. In a real implementation, this would be the actual webpage content extracted for analysis.";
                }
                
                showNotification('Content fetched successfully', 'success');
            } catch (error) {
                console.error('Fetch failed:', error);
                showNotification('Failed to fetch content', 'error');
            } finally {
                fetchBtn.innerHTML = originalText;
                fetchBtn.disabled = false;
            }
        });
    }
}

// ========================================
// Handle AI Analysis
// ========================================
async function handleAIAnalysis() {
    console.log('AI analysis started');
    
    const scanBtn = document.getElementById('aiScanBtn');
    const activeTab = document.querySelector('.ai-tab-pane.active');
    
    if (!activeTab) {
        showNotification('Please select an input method', 'warning');
        return;
    }

    // Determine input type and get data
    let inputData = {};
    let formData = null;
    let isFileUpload = false;
    
    if (activeTab.id === 'tab-paste') {
        // Text mode
        const textInput = document.getElementById('aiTextInput');
        if (!textInput || !textInput.value.trim()) {
            showNotification('Please enter text to analyze', 'warning');
            return;
        }
        
        inputData = {
            type: 'text',
            content: textInput.value.trim()
        };
        
    } else if (activeTab.id === 'tab-url') {
        // URL mode
        const urlInput = document.getElementById('aiUrlInput');
        if (!urlInput || !urlInput.value.trim()) {
            showNotification('Please enter a URL', 'warning');
            return;
        }
        
        inputData = {
            type: 'url',
            url: urlInput.value.trim()
        };
        
    } else if (activeTab.id === 'tab-file') {
        // File mode
        const fileInput = document.getElementById('aiFileInput');
        if (!fileInput || !fileInput.files.length) {
            showNotification('Please select a file', 'warning');
            return;
        }
        
        isFileUpload = true;
        formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('type', 'file');
    }

    // Show loading state
    const originalText = scanBtn.innerHTML;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ANALYSING...';
    scanBtn.disabled = true;

    try {
        let response;
        
        if (isFileUpload) {
            response = await fetch('/api/scan/ai', {
                method: 'POST',
                body: formData
            });
        } else {
            response = await fetch('/api/scan/ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(inputData)
            });
        }

        if (!response.ok) {
            throw new Error('Analysis failed');
        }

        const result = await response.json();
        console.log('AI analysis result:', result);

        // Update UI with results
        updateResults(result);

        showNotification('AI analysis completed', 'success');

    } catch (error) {
        console.error('AI analysis failed:', error);
        showNotification(error.message || 'Analysis failed', 'error');
    } finally {
        scanBtn.innerHTML = originalText;
        scanBtn.disabled = false;
    }
}

// ========================================
// Update UI with Results
// ========================================
function updateResults(data) {
    console.log('Updating results:', data);
    
    // Update AI Probability meter
    const meterValue = document.getElementById('aiMeterValue');
    const meterFill = document.getElementById('aiMeterFill');
    const probability = data.ai_probability || 0;
    
    if (meterValue) {
        const percent = Math.round(probability * 100);
        meterValue.textContent = percent + '%';
        
        // Update color based on probability
        if (probability >= 0.7) {
            meterValue.style.color = '#ff4d6d';
        } else if (probability >= 0.4) {
            meterValue.style.color = '#ffaa00';
        } else {
            meterValue.style.color = '#00ffd0';
        }
    }
    
    if (meterFill) {
        meterFill.style.width = (probability * 100) + '%';
    }
    
    // Update Verdict badge
    const verdictBadge = document.getElementById('aiVerdictBadge');
    const verdictProb = document.getElementById('aiVerdictProb');
    
    if (verdictBadge) {
        const verdict = data.verdict || 'HUMAN';
        verdictBadge.textContent = verdict;
        
        // Update badge style
        verdictBadge.className = 'verdict-badge-large';
        if (verdict === 'AI_GENERATED') {
            verdictBadge.classList.add('verdict-ai');
        } else if (verdict === 'MIXED' || verdict === 'SUSPICIOUS') {
            verdictBadge.classList.add('verdict-suspicious');
        } else {
            verdictBadge.classList.add('verdict-human');
        }
    }
    
    if (verdictProb) {
        const prob = data.ai_probability ? Math.round(data.ai_probability * 100) : 0;
        verdictProb.textContent = `Confidence: ${prob}%`;
    }
    
    // Update Explanation
    const explanation = document.getElementById('aiExplanation');
    if (explanation && data.explanation) {
        explanation.textContent = data.explanation;
    }
    
    // Update Stats
    const statChars = document.getElementById('statChars');
    const statSentences = document.getElementById('statSentences');
    const statType = document.getElementById('statType');
    
    if (statChars && data.characters) {
        statChars.textContent = data.characters;
    }
    
    if (statSentences && data.sentence_count) {
        statSentences.textContent = data.sentence_count;
    }
    
    if (statType && data.input_type) {
        let typeDisplay = '—';
        if (data.input_type === 'text') typeDisplay = 'Text';
        else if (data.input_type === 'url') typeDisplay = 'URL';
        else if (data.input_type === 'file') typeDisplay = 'File';
        statType.textContent = typeDisplay;
    }
    
    // Update Heatmap
    const heatmap = document.getElementById('aiHeatmap');
    if (heatmap && data.sentences) {
        heatmap.innerHTML = '';
        
        data.sentences.forEach(item => {
            const score = item.score || 0;
            const sentenceEl = document.createElement('div');
            sentenceEl.className = 'sentence-item';
            
            // Determine class based on score
            if (score >= 0.75) {
                sentenceEl.classList.add('warning');
            } else if (score >= 0.45) {
                sentenceEl.classList.add('highlight');
            }
            
            // Determine icon
            let icon = 'fa-circle';
            if (score >= 0.75) {
                icon = 'fa-exclamation-triangle';
            } else if (score >= 0.45) {
                icon = 'fa-clock';
            } else {
                icon = 'fa-check-circle';
            }
            
            const iconClass = score >= 0.75 ? 'warning' : '';
            
            sentenceEl.innerHTML = `
                <i class="fas ${icon} sentence-icon ${iconClass}"></i>
                <span class="sentence-text">${escapeHtml(item.text)}</span>
                <span class="sentence-score ${score >= 0.75 ? 'high' : ''}">${Math.round(score * 100)}%</span>
            `;
            
            heatmap.appendChild(sentenceEl);
        });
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
        border: 1px solid ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#3aa0ff'};
        border-radius: 12px;
        color: #fff;
        font-family: 'JetBrains Mono', monospace;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
        animation: slideIn 0.3s ease;
    `;
    
    toast.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}" style="margin-right: 10px; color: ${type === 'error' ? '#ff4d6d' : type === 'success' ? '#00ffd0' : '#3aa0ff'};"></i>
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