from flask import Flask, render_template, request, jsonify, Response
import os
import logging
from datetime import datetime
import random
import csv
from io import StringIO

app = Flask(__name__,
            template_folder='../frontend/templates',
            static_folder='../frontend/static')

logging.basicConfig(level=logging.DEBUG)

# ========================================
# In-memory storage for watchlist
# ========================================
watchlist = []
watchlist_counter = 0

# ========================================
# Alerts & Audit Logs Storage
# ========================================
alerts_data = []
audit_logs = []

# ========================================
# Risk Score Aggregator Storage
# ========================================
risk_history = []
risk_counter = 0

# ========================================
# Browser Extension Storage
# ========================================
scan_history = []
scan_counter = 0

# ========================================
# Model Management Storage
# ========================================
model_versions = [
    {
        'version': 'v2.3.1',
        'accuracy': '98.5',
        'precision': '97.8',
        'recall': '96.9',
        'f1': '97.3',
        'active': True
    },
    {
        'version': 'v2.3.0',
        'accuracy': '97.2',
        'precision': '96.5',
        'recall': '95.8',
        'f1': '96.1',
        'active': False
    },
    {
        'version': 'v2.2.5',
        'accuracy': '96.8',
        'precision': '95.9',
        'recall': '95.2',
        'f1': '95.5',
        'active': False
    },
    {
        'version': 'v2.2.0',
        'accuracy': '95.4',
        'precision': '94.8',
        'recall': '94.1',
        'f1': '94.4',
        'active': False
    },
    {
        'version': 'v2.1.3',
        'accuracy': '94.7',
        'precision': '93.9',
        'recall': '93.2',
        'f1': '93.5',
        'active': False
    }
]

feedback_queue = [
    {'id': 'FB-1001', 'url': 'paypal-login.xyz', 'label': 'malicious', 'status': 'pending', 'created': '2 min ago'},
    {'id': 'FB-1002', 'url': 'amazon-verify.net', 'label': 'suspicious', 'status': 'processing', 'created': '5 min ago'},
    {'id': 'FB-1003', 'url': 'microsoft-security.com', 'label': 'safe', 'status': 'completed', 'created': '12 min ago'},
    {'id': 'FB-1004', 'url': 'apple-id-verify.xyz', 'label': 'malicious', 'status': 'pending', 'created': '18 min ago'},
    {'id': 'FB-1005', 'url': 'google-docs-share.net', 'label': 'suspicious', 'status': 'pending', 'created': '25 min ago'}
]

feedback_counter = 1005

# Generate initial data for alerts and audit logs
def init_alerts_data():
    global alerts_data, audit_logs
    
    modules = ['URL Scan', 'Email Scan', 'Network Scan', 'Image Analysis', 'AI Detection', 'Attachment Scan']
    severities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
    statuses = ['OPEN', 'INVESTIGATING', 'RESOLVED']
    references = [
        'paypal-login.xyz',
        'invoice_attachment.eml',
        'bank_login.png',
        'scanme.nmap.org',
        'secure-verify.com',
        'malware.exe',
        '192.168.1.105',
        'amazon-account.net',
        'microsoft-security-alert.com',
        'google-docs-share.xyz',
        'urgent_message.eml',
        'document.pdf'
    ]
    
    actions = ['SCAN', 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'EXPORT', 'FILTER']
    actors = ['admin', 'system', 'analyst_john', 'analyst_sarah', 'soc_lead']
    
    # Generate 50 sample alerts
    for i in range(50):
        risk = random.randint(10, 98)
        severity = 'CRITICAL' if risk > 85 else 'HIGH' if risk > 70 else 'MEDIUM' if risk > 40 else 'LOW'
        
        alerts_data.append({
            'module': random.choice(modules),
            'reference': random.choice(references),
            'risk': risk,
            'severity': severity,
            'status': random.choice(statuses),
            'time': f"{random.randint(1, 60)} min ago"
        })
    
    # Sort by risk
    alerts_data.sort(key=lambda x: x['risk'], reverse=True)
    
    # Generate 30 sample audit logs
    for i in range(30):
        audit_logs.append({
            'id': i + 1,
            'action': random.choice(actions),
            'actor': random.choice(actors),
            'module': random.choice(modules),
            'object': f"obj_{random.randint(1000, 9999)}",
            'detail': f"Action performed on {random.choice(references)}",
            'time': f"{random.randint(1, 120)} min ago"
        })
    
    # Sort by time (newest first)
    audit_logs.sort(key=lambda x: int(x['time'].split()[0]), reverse=True)

# Initialize alerts data
init_alerts_data()

# ========================================
# HTML Routes
# ========================================

@app.route('/')
def index():
    return render_template('dashboard.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/email-scan')
def email_scan():
    return render_template('email_scan.html')

@app.route('/url-intel')
def url_intel():
    return render_template('url_intel.html')

@app.route('/network-scan')
def network_scan():
    return render_template('network_scan.html')

@app.route('/attachment')
def attachment():
    return render_template('attachment.html')

@app.route('/ai-detection')
def ai_detection():
    return render_template('ai_detection.html')

@app.route('/image-analysis')
def image_analysis():
    return render_template('image_analysis.html')

@app.route('/detection_rules')
def detection_rules():
    return render_template('detection_rules.html')

@app.route('/ml_classifier')
def ml_classifier():
    return render_template('ml_classifier.html')

@app.route('/platform_monitor')
def platform_monitor():
    return render_template('platform_monitor.html')

@app.route('/live_monitor')
def live_monitor():
    return render_template('live_monitor.html')

@app.route('/alerts')
def alerts():
    return render_template('alerts.html')

@app.route('/risk_score')
def risk_score():
    return render_template('risk_score.html')

@app.route('/extension')
def extension_dashboard():
    """Browser Extension & Integration Dashboard"""
    return render_template('extension.html')

@app.route('/threat_explain')
def threat_explain():
    """Threat Explanation & Awareness Dashboard"""
    return render_template('threat_explain.html')

@app.route('/model_mgmt')
def model_mgmt():
    """Model Management Dashboard"""
    return render_template('model_mgmt.html')

@app.route('/architecture')
def architecture():
    """Model Management Dashboard"""
    return render_template('architecture.html')

# ========================================
# API Routes
# ========================================

@app.route('/api/scan', methods=['POST'])
def api_scan():
    """Unified scan endpoint for dashboard"""
    app.logger.debug('Dashboard scan API called')
    
    try:
        scan_type = request.form.get('type', 'url')
        
        # Log what was received
        if scan_type == 'url':
            url = request.form.get('url', '')
            app.logger.debug(f'URL scan: {url}')
        elif scan_type == 'file':
            file = request.files.get('file')
            app.logger.debug(f'File scan: {file.filename if file else "None"}')
        elif scan_type == 'image':
            image = request.files.get('image')
            app.logger.debug(f'Image scan: {image.filename if image else "None"}')
        
        # Generate simulated scan results
        result = generate_scan_results()
        
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Scan error: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/scan/email', methods=['POST'])
def api_scan_email():
    """Scan email for phishing threats"""
    app.logger.debug('Email scan API called')
    
    try:
        # Check if it's a file upload or JSON
        if request.files:
            # Handle file upload
            file = request.files.get('email_file')
            
            if file:
                filename = file.filename
                app.logger.debug(f'Scanning email file: {filename}')
                
                # Simulate file analysis based on filename
                risk_score = random.randint(30, 95)
                
                # Generate indicators based on risk score
                if risk_score >= 70:
                    indicators = [
                        "Suspicious attachment detected",
                        "Potential malware in attachment",
                        "Email spoofing indicators"
                    ]
                    malicious = random.randint(2, 4)
                    suspicious = random.randint(1, 3)
                    safe = 0
                    verdict = "MALICIOUS"
                    summary = "This email contains malicious attachments and phishing indicators."
                elif risk_score >= 40:
                    indicators = [
                        "Suspicious sender domain",
                        "Unusual attachment type",
                        "Urgency language detected"
                    ]
                    malicious = 0
                    suspicious = random.randint(2, 4)
                    safe = random.randint(0, 1)
                    verdict = "SUSPICIOUS"
                    summary = "This email shows suspicious patterns requiring further investigation."
                else:
                    indicators = [
                        "Clean email",
                        "No threats detected"
                    ]
                    malicious = 0
                    suspicious = 0
                    safe = random.randint(1, 3)
                    verdict = "SAFE"
                    summary = "No significant threats detected in this email."
                
                result = {
                    'risk_score': risk_score,
                    'verdict': verdict,
                    'malicious': malicious,
                    'suspicious': suspicious,
                    'safe': safe,
                    'summary': summary,
                    'indicators': indicators
                }
                
                app.logger.debug(f'Email scan result: {result}')
                return jsonify(result)
            else:
                return jsonify({'error': 'No file provided'}), 400
        else:
            # Handle JSON request (paste mode)
            data = request.json
            email_id = data.get('email_id', '')
            email_content = data.get('email_content', '')
            
            app.logger.debug(f'Scanning email content for: {email_id}')
            
            # Analyze email content
            content_lower = email_content.lower()
            
            # Simple heuristic analysis
            risk_score = random.randint(20, 90)
            
            indicators = []
            
            # Check for common phishing indicators
            if any(word in content_lower for word in ['urgent', 'immediately', 'verify', 'account suspended']):
                indicators.append("Urgency language detected")
                risk_score = min(95, risk_score + 15)
            
            if any(word in content_lower for word in ['click here', 'login', 'update your information']):
                indicators.append("Suspicious call-to-action")
                risk_score = min(95, risk_score + 10)
            
            if any(word in content_lower for word in ['password', 'credit card', 'ssn', 'social security']):
                indicators.append("Requests sensitive information")
                risk_score = min(95, risk_score + 20)
            
            if 'attachment' in content_lower or 'attach' in content_lower:
                indicators.append("Email contains attachment")
            
            # Check sender domain
            if 'paypal' in email_id or 'amazon' in email_id or 'apple' in email_id:
                if '.com' not in email_id or '-' in email_id.split('@')[0]:
                    indicators.append("Suspicious sender domain")
                    risk_score = min(95, risk_score + 25)
            
            # Add default indicators if none found
            if not indicators:
                indicators = ["No significant indicators detected"]
            
            # Determine verdict based on risk score
            if risk_score >= 70:
                verdict = "MALICIOUS"
                malicious = random.randint(2, 4)
                suspicious = random.randint(1, 2)
                safe = 0
                summary = "This email contains multiple phishing indicators and should be blocked."
            elif risk_score >= 40:
                verdict = "SUSPICIOUS"
                malicious = 0
                suspicious = random.randint(2, 4)
                safe = random.randint(0, 1)
                summary = "This email shows suspicious patterns requiring further investigation."
            else:
                verdict = "SAFE"
                malicious = 0
                suspicious = 0
                safe = random.randint(1, 3)
                summary = "No significant threats detected in this email."
            
            result = {
                'risk_score': risk_score,
                'verdict': verdict,
                'malicious': malicious,
                'suspicious': suspicious,
                'safe': safe,
                'summary': summary,
                'indicators': indicators[:3]  # Limit to 3 indicators
            }
            
            app.logger.debug(f'Email scan result: {result}')
            return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Email scan error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/ml/classify', methods=['POST'])
def api_ml_classify():
    """ML Classifier endpoint for hybrid AI detection"""
    app.logger.debug('ML Classifier API called')
    
    try:
        data = request.json
        url = data.get('url', '')
        rf_weight = float(data.get('rf_weight', 0.4))
        bert_weight = float(data.get('bert_weight', 0.6))
        
        app.logger.debug(f'Classifying URL: {url} with weights RF:{rf_weight}, BERT:{bert_weight}')
        
        # Simulate ML predictions
        # In production, this would call actual ML models
        
        # Random Forest simulation
        rf_score = random.randint(40, 90)
        rf_label = "PHISHING" if rf_score > 60 else "LEGITIMATE"
        
        # BERT simulation  
        bert_score = random.randint(50, 95)
        bert_label = "PHISHING" if bert_score > 65 else "LEGITIMATE"
        
        # Ensemble score
        final_score = int((rf_score * rf_weight) + (bert_score * bert_weight))
        
        # Determine verdict
        if final_score < 30:
            verdict = "SAFE"
        elif final_score < 60:
            verdict = "SUSPICIOUS"
        else:
            verdict = "MALICIOUS"
        
        # Confidence (simulated)
        confidence = random.randint(85, 98)
        
        # Top features
        features = [
            "URL length > 75",
            "Suspicious keywords detected",
            "High entropy score",
            "Multiple subdomains",
            "Brand name misuse"
        ][:random.randint(3, 5)]
        
        result = {
            'url': url,
            'final_score': final_score,
            'verdict': verdict,
            'confidence': confidence,
            'rf': {
                'score': rf_score,
                'label': rf_label
            },
            'bert': {
                'score': bert_score,
                'label': bert_label
            },
            'features': features
        }
        
        app.logger.debug(f'Classification result: {result}')
        
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'ML Classification error: {str(e)}')
        return jsonify({'error': str(e)}), 500
    
    
# ========================================
# URL Scan API Route
# ========================================

@app.route('/api/scan/url', methods=['POST'])
def api_scan_url_detailed():
    """Scan URL for phishing threats (detailed version)"""
    app.logger.debug('Detailed URL scan API called')
    
    try:
        data = request.json
        url = data.get('url', '')
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        app.logger.debug(f'Scanning URL: {url}')
        
        # Extract domain from URL
        import re
        domain_match = re.search(r'(?:https?://)?(?:www\.)?([^/]+)', url)
        domain = domain_match.group(1) if domain_match else url
        
        # Simulate analysis results
        risk_score = random.randint(10, 95)
        
        # Domain info
        years = random.randint(1, 15)
        months = random.randint(1, 11)
        
        # SSL status
        ssl_valid = random.choice([True, False])
        ssl_days_left = random.randint(1, 90) if ssl_valid else 0
        
        # Generate flags based on risk
        flags = []
        if risk_score > 70:
            flags.append({'text': 'Suspicious TLD', 'class': 'warning'})
            flags.append({'text': 'New Domain', 'class': 'warning'})
            flags.append({'text': 'URL Shortener', 'class': 'warning'})
        elif risk_score > 40:
            flags.append({'text': 'New Domain', 'class': 'warning'})
            flags.append({'text': 'Valid SSL', 'class': 'safe'})
        else:
            flags.append({'text': 'Valid SSL', 'class': 'safe'})
            flags.append({'text': 'Established Domain', 'class': 'safe'})
        
        result = {
            'url': url,
            'domain': domain,
            'risk_score': risk_score,
            'registrar': random.choice(['GoDaddy', 'Namecheap', 'Google Domains', 'Cloudflare', 'Amazon Registrar']),
            'created': f'{years} years, {months} months',
            'expiry': f'{datetime.now().year + 1}-{random.randint(1,12):02d}-{random.randint(1,28):02d}',
            'ssl_valid': ssl_valid,
            'ssl_issuer': random.choice(['Let\'s Encrypt', 'DigiCert', 'Sectigo', 'GlobalSign']) if ssl_valid else 'N/A',
            'ssl_expiry': f'{datetime.now().year + 1}-{random.randint(1,12):02d}-{random.randint(1,28):02d}' if ssl_valid else 'N/A',
            'ssl_days_left': ssl_days_left,
            'ip_address': f'{random.randint(1,255)}.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(1,255)}',
            'nameservers': f'ns{random.randint(1,3)}.{random.choice(["cloudflare", "google", "aws"])}.com',
            'location': random.choice(['United States', 'Germany', 'Singapore', 'United Kingdom', 'Canada']),
            'a_record': f'{random.randint(1,255)}.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(1,255)}',
            'mx_records': f'mail.{domain}',
            'txt_records': random.choice(['v=spf1 include:spf.protection.outlook.com -all', 'v=DMARC1; p=none;', '—']),
            'heuristic_score': random.randint(10, 95),
            'heuristic_confidence': random.randint(70, 98),
            'heuristic_findings': f'{random.randint(2, 8)} anomalies',
            'ml_score': random.randint(10, 95),
            'ml_model': 'v2.3.1',
            'ml_prediction': random.choice(['Legitimate', 'Suspicious', 'Malicious']),
            'combined_score': risk_score,
            'combined_risk': 'HIGH' if risk_score > 70 else 'MEDIUM' if risk_score > 40 else 'LOW',
            'combined_confidence': random.randint(80, 98),
            'flags': flags,
            'summary': f"This domain {'appears suspicious' if risk_score > 50 else 'appears legitimate'} with {risk_score} risk score. {flags[0]['text'] if flags else 'No significant issues detected.'}"
        }
        
        app.logger.debug(f'URL scan result: {result}')
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'URL scan error: {str(e)}')
        return jsonify({'error': str(e)}), 500

# ========================================
# Network Scan API Route
# ========================================

@app.route('/api/scan/network', methods=['POST'])
def api_scan_network():
    """Scan network target for open ports"""
    app.logger.debug('Network scan API called')
    
    try:
        data = request.json
        target = data.get('target', '')
        
        if not target:
            return jsonify({'error': 'Target is required'}), 400
        
        app.logger.debug(f'Scanning target: {target}')
        
        # Simulate port scan results
        # Common ports and their services
        common_ports = [
            {'port': 21, 'service': 'FTP', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 22, 'service': 'SSH', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 23, 'service': 'Telnet', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 25, 'service': 'SMTP', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 53, 'service': 'DNS', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 80, 'service': 'HTTP', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 110, 'service': 'POP3', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 135, 'service': 'RPC', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 139, 'service': 'NetBIOS', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 143, 'service': 'IMAP', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 443, 'service': 'HTTPS', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 445, 'service': 'SMB', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 993, 'service': 'IMAPS', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 995, 'service': 'POP3S', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 1723, 'service': 'PPTP', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 3306, 'service': 'MySQL', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 3389, 'service': 'RDP', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 5432, 'service': 'PostgreSQL', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 5900, 'service': 'VNC', 'protocol': 'tcp', 'risk': 'HIGH'},
            {'port': 8080, 'service': 'HTTP-Alt', 'protocol': 'tcp', 'risk': 'MEDIUM'},
            {'port': 8443, 'service': 'HTTPS-Alt', 'protocol': 'tcp', 'risk': 'LOW'},
            {'port': 27017, 'service': 'MongoDB', 'protocol': 'tcp', 'risk': 'MEDIUM'}
        ]
        
        # Randomly select 3-8 ports
        num_ports = random.randint(3, 8)
        selected_ports = random.sample(common_ports, num_ports)
        
        # Sort by port number
        selected_ports.sort(key=lambda x: x['port'])
        
        # Extract just the port numbers for the open_ports list
        open_ports = [p['port'] for p in selected_ports]
        
        # Determine overall risk level based on open ports
        high_risk_count = sum(1 for p in selected_ports if p['risk'] == 'HIGH')
        
        if high_risk_count >= 2:
            risk_level = 'HIGH'
        elif high_risk_count >= 1:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'
        
        # Host status (always UP for simulation)
        host_status = 'UP'
        
        result = {
            'target': target,
            'open_ports': open_ports,
            'risk_level': risk_level,
            'host_status': host_status,
            'port_details': selected_ports
        }
        
        app.logger.debug(f'Network scan result: {result}')
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Network scan error: {str(e)}')
        return jsonify({'error': str(e)}), 500

# ========================================
# Attachment Scan API Route
# ========================================

@app.route('/api/scan/attachment', methods=['POST'])
def api_scan_attachment():
    """Scan attachment for malware"""
    app.logger.debug('Attachment scan API called')
    
    try:
        if 'attachment_file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['attachment_file']
        filename = file.filename
        file_ext = os.path.splitext(filename)[1].lower()
        
        app.logger.debug(f'Scanning attachment: {filename}')
        
        # Simulate malware analysis based on file extension
        risk_score = random.randint(10, 95)
        
        # Determine attack possibility
        if risk_score >= 70:
            attack_possibility = 'HIGH'
        elif risk_score >= 40:
            attack_possibility = 'MEDIUM'
        else:
            attack_possibility = 'LOW'
        
        # Generate flags based on file type and risk
        flags = []
        
        # Common malware indicators
        if file_ext in ['.exe', '.msi', '.bat', '.cmd']:
            flags.append('Executable file detected')
            if risk_score > 50:
                flags.append('Potential malware signature')
        
        if file_ext in ['.zip', '.rar', '.7z']:
            flags.append('Compressed archive')
            if risk_score > 60:
                flags.append('Encrypted content detected')
        
        if file_ext in ['.pdf']:
            flags.append('PDF document')
            if risk_score > 40:
                flags.append('Suspicious JavaScript in PDF')
            if risk_score > 70:
                flags.append('Exploit detected')
        
        if file_ext in ['.docx', '.doc', '.xlsx', '.xls']:
            flags.append('Office document')
            if risk_score > 50:
                flags.append('Suspicious macros detected')
        
        if file_ext in ['.js', '.vbs', '.ps1']:
            flags.append('Script file')
            if risk_score > 60:
                flags.append('Obfuscated code detected')
        
        # Add random flags based on risk
        if risk_score > 80:
            flags.append('Known malware signature')
            flags.append('Multiple sandbox evasion techniques')
        elif risk_score > 60:
            flags.append('Suspicious behavior detected')
        elif risk_score > 30:
            flags.append('Minor anomalies detected')
        
        # Ensure at least one flag
        if not flags:
            flags.append('Clean file')
        
        # Limit to 4 flags max
        flags = flags[:4]
        
        result = {
            'risk_score': risk_score,
            'attack_possibility': attack_possibility,
            'flags': flags
        }
        
        app.logger.debug(f'Attachment scan result: {result}')
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Attachment scan error: {str(e)}')
        return jsonify({'error': str(e)}), 500

# ========================================
# AI Detection API Route
# ========================================

@app.route('/api/scan/ai', methods=['POST'])
def api_scan_ai():
    """Detect AI-generated content"""
    app.logger.debug('AI detection API called')
    
    try:
        # Check if it's a file upload
        if 'file' in request.files:
            file = request.files['file']
            filename = file.filename
            app.logger.debug(f'Scanning file: {filename}')
            
            # Simulate file analysis
            input_type = 'file'
            content = f"Sample content from file: {filename}"
            
        else:
            # Handle JSON request
            data = request.json
            input_type = data.get('type', 'text')
            
            if input_type == 'text':
                content = data.get('content', '')
            elif input_type == 'url':
                url = data.get('url', '')
                content = f"Sample content fetched from URL: {url}"
            else:
                content = ''
        
        # Simulate AI detection
        # Generate random probability
        ai_probability = random.uniform(0.1, 0.95)
        
        # Determine verdict
        if ai_probability >= 0.7:
            verdict = "AI_GENERATED"
            explanation = "High likelihood of AI-generated content. Multiple patterns indicate synthetic text generation."
        elif ai_probability >= 0.4:
            verdict = "MIXED"
            explanation = "Mixed signals detected. Content shows both human and AI characteristics."
        else:
            verdict = "HUMAN"
            explanation = "Content appears to be human-written with natural language patterns."
        
        # Generate random sentences for heatmap
        sentences = [
            {"text": "This is an example sentence that might be AI-generated.", "score": random.uniform(0.6, 0.95)},
            {"text": "Another sentence with different probability score.", "score": random.uniform(0.2, 0.8)},
            {"text": "This one looks more human-written.", "score": random.uniform(0.1, 0.4)},
            {"text": "AI patterns detected in this sentence structure.", "score": random.uniform(0.7, 0.9)},
            {"text": "Natural language with human-like variations.", "score": random.uniform(0.2, 0.5)}
        ]
        
        # Sort by score for better visualization
        sentences.sort(key=lambda x: x['score'], reverse=True)
        
        result = {
            'ai_probability': round(ai_probability, 2),
            'verdict': verdict,
            'explanation': explanation,
            'sentences': sentences[:4],  # Limit to 4 sentences
            'characters': len(content) + random.randint(100, 500),
            'sentence_count': len(sentences),
            'input_type': input_type
        }
        
        app.logger.debug(f'AI detection result: {result}')
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'AI detection error: {str(e)}')
        return jsonify({'error': str(e)}), 500
    
# ========================================
# Image Analysis API Route
# ========================================

@app.route('/api/scan/image', methods=['POST'])
def api_scan_image():
    """Analyze image for steganography"""
    app.logger.debug('Image analysis API called')
    
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        filename = file.filename
        file_ext = os.path.splitext(filename)[1].lower()
        
        app.logger.debug(f'Analyzing image: {filename}')
        
        # Simulate steganography analysis
        risk_score = random.randint(10, 95)
        
        # Generate attack vectors based on risk score
        attack_vectors = []
        
        if risk_score > 70:
            attack_vectors.append("Hidden payload detected in LSB layers")
            attack_vectors.append("Suspicious pixel pattern anomalies")
            attack_vectors.append("Encrypted data block found")
            attack_vectors.append("Multiple steganography techniques detected")
        elif risk_score > 40:
            attack_vectors.append("LSB steganography suspected")
            attack_vectors.append("Unusual color distribution")
            attack_vectors.append("Metadata anomalies detected")
        else:
            attack_vectors.append("No obvious steganography detected")
            attack_vectors.append("Clean image with normal patterns")
        
        # Limit to 3-4 vectors
        attack_vectors = attack_vectors[:random.randint(2, 4)]
        
        # Generate AI analysis
        ai_analysis_options = [
            "Image appears to contain hidden data in the least significant bits. Statistical analysis shows anomalies consistent with steganography.",
            "LSB encoding detected. The image contains approximately 2KB of hidden payload. Decoding suggests text content.",
            "Multiple steganography techniques detected including LSB and DCT coefficient manipulation. Hidden data appears encrypted.",
            "No significant steganography detected. Image appears clean with normal statistical properties.",
            "Suspicious patterns found in color channel 3. Possible hidden data structure identified."
        ]
        ai_analysis = random.choice(ai_analysis_options)
        
        # Generate hidden text if risk is high enough
        hidden_text = ""
        if risk_score > 50:
            hidden_text_options = [
                "SECRET_MESSAGE=admin_credentials\nENCRYPTION=AES256\nPAYLOAD=steganography_detected",
                "hidden_key=backdoor_access\npayload_id=stg_2025\nmessage=unauthorized_access",
                "FLAG=CTF{steganography_detected}\nENCODING=LSB\nCHANNEL=RGB",
                "username=admin\npassword=secret123\nnote=This is a test message"
            ]
            hidden_text = random.choice(hidden_text_options)
        else:
            hidden_text = "No hidden data found"
        
        result = {
            'risk_score': risk_score,
            'attack_vectors': attack_vectors,
            'ai_analysis': ai_analysis,
            'hidden_text': hidden_text
        }
        
        app.logger.debug(f'Image analysis result: {result}')
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Image analysis error: {str(e)}')
        return jsonify({'error': str(e)}), 500



# ========================================
# Platform Monitor API Routes
# ========================================

@app.route('/api/monitor/add', methods=['POST'])
def api_monitor_add():
    """Add target to watchlist"""
    global watchlist_counter
    app.logger.debug('Add to watchlist API called')
    
    try:
        data = request.json
        url = data.get('url')
        label = data.get('label')
        interval = data.get('interval', 60)
        threshold = data.get('threshold', 50)
        
        watchlist_counter += 1
        item = {
            'id': str(watchlist_counter),
            'url': url,
            'label': label,
            'interval': interval,
            'threshold': threshold,
            'last_scanned': 'Just now',
            'risk': random.randint(10, 95),
            'verdict': random.choice(['SAFE', 'SUSPICIOUS', 'MALICIOUS'])
        }
        
        watchlist.append(item)
        app.logger.debug(f'Added to watchlist: {item}')
        
        return jsonify(item)
        
    except Exception as e:
        app.logger.error(f'Error adding to watchlist: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/monitor/list', methods=['GET'])
def api_monitor_list():
    """Get watchlist"""
    app.logger.debug('Get watchlist API called')
    
    # Update random values for demo
    for item in watchlist:
        item['risk'] = random.randint(10, 95)
        item['verdict'] = random.choice(['SAFE', 'SUSPICIOUS', 'MALICIOUS'])
        item['last_scanned'] = f"{random.randint(1, 5)} min ago"
    
    return jsonify(watchlist)

@app.route('/api/monitor/remove', methods=['POST'])
def api_monitor_remove():
    """Remove from watchlist"""
    app.logger.debug('Remove from watchlist API called')
    
    try:
        data = request.json
        item_id = data.get('id')
        
        global watchlist
        watchlist = [item for item in watchlist if item['id'] != item_id]
        
        app.logger.debug(f'Removed item {item_id}')
        return jsonify({'success': True})
        
    except Exception as e:
        app.logger.error(f'Error removing from watchlist: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/monitor/feed', methods=['GET'])
def api_monitor_feed():
    """Get threat feed"""
    app.logger.debug('Get threat feed API called')
    
    # Generate random feed items
    modules = ['URL Scan', 'Email Scan', 'Network Scan', 'Image Analysis', 'AI Detection']
    verdicts = ['SAFE', 'SUSPICIOUS', 'MALICIOUS']
    times = ['just now', '2 min ago', '5 min ago', '12 min ago', '18 min ago']
    
    feed = []
    for i in range(5):
        feed.append({
            'module': random.choice(modules),
            'reference': f"{random.choice(['paypal', 'amazon', 'apple', 'microsoft', 'google'])}-{random.randint(100,999)}.com",
            'risk': random.randint(20, 98),
            'verdict': random.choice(verdicts),
            'time': random.choice(times)
        })
    
    return jsonify(feed)

# ========================================
# Live Monitor API Routes
# ========================================

@app.route('/api/live/feed', methods=['GET'])
def api_live_feed():
    """Get live threat feed data for Live Monitor"""
    app.logger.debug('Live feed API called')
    
    # Generate dynamic simulated data
    modules = ['URL Scan', 'Email Scan', 'Network Scan', 'Image Analysis', 'AI Detection', 'Attachment Scan']
    verdicts = ['SAFE', 'SUSPICIOUS', 'MALICIOUS']
    
    # Create realistic references
    references = [
        'paypal-login.xyz',
        'invoice_attachment.eml',
        'bank_login.png',
        'scanme.nmap.org',
        'secure-verify.com',
        'document.pdf',
        '192.168.1.105',
        'amazon-account.net',
        'microsoft-security-alert.com',
        'google-docs-share.xyz'
    ]
    
    # Time strings
    times = ['just now', '2 sec ago', '5 sec ago', '10 sec ago', '15 sec ago', '30 sec ago']
    
    # Generate 5-8 random items
    num_items = random.randint(5, 8)
    feed = []
    
    for i in range(num_items):
        risk = random.randint(5, 98)
        verdict = random.choice(verdicts)
        
        # Adjust verdict based on risk for realism
        if risk < 30:
            verdict = 'SAFE'
        elif risk < 60:
            verdict = 'SUSPICIOUS'
        else:
            verdict = 'MALICIOUS'
        
        feed.append({
            'module': random.choice(modules),
            'reference': random.choice(references),
            'risk': risk,
            'verdict': verdict,
            'time': random.choice(times)
        })
    
    # Sort by risk (highest first)
    feed.sort(key=lambda x: x['risk'], reverse=True)
    
    return jsonify(feed)

# ========================================
# Alerts & Audit API Routes
# ========================================

@app.route('/api/alerts/feed', methods=['GET'])
def api_alerts_feed():
    """Get live alert feed"""
    app.logger.debug('Alerts feed API called')
    
    # Update some values for realism
    for alert in alerts_data[:5]:
        alert['time'] = f"{random.randint(1, 5)} sec ago"
    
    # Shuffle to simulate new alerts
    random.shuffle(alerts_data)
    
    return jsonify(alerts_data)

@app.route('/api/alerts/filter', methods=['POST'])
def api_alerts_filter():
    """Filter alerts based on criteria"""
    app.logger.debug('Alerts filter API called')
    
    try:
        filters = request.json
        severity = filters.get('severity', 'all')
        module = filters.get('module', 'all')
        status = filters.get('status', 'all')
        from_date = filters.get('from')
        to_date = filters.get('to')
        
        filtered = alerts_data.copy()
        
        if severity != 'all':
            filtered = [a for a in filtered if a['severity'] == severity]
        
        if module != 'all':
            filtered = [a for a in filtered if a['module'] == module]
        
        if status != 'all':
            filtered = [a for a in filtered if a['status'] == status]
        
        # Date filtering would be implemented here in production
        
        return jsonify(filtered)
        
    except Exception as e:
        app.logger.error(f'Error filtering alerts: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/alerts/export', methods=['GET'])
def api_alerts_export():
    """Export alerts as CSV"""
    app.logger.debug('Alerts export API called')
    
    try:
        si = StringIO()
        cw = csv.writer(si)
        
        # Write header
        cw.writerow(['Module', 'Reference', 'Risk Score', 'Severity', 'Status', 'Time'])
        
        # Write data
        for alert in alerts_data:
            cw.writerow([
                alert['module'],
                alert['reference'],
                alert['risk'],
                alert['severity'],
                alert['status'],
                alert['time']
            ])
        
        output = si.getvalue()
        
        return Response(
            output,
            mimetype='text/csv',
            headers={'Content-Disposition': f'attachment;filename=alerts_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'}
        )
        
    except Exception as e:
        app.logger.error(f'Error exporting alerts: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/audit/logs', methods=['GET'])
def api_audit_logs():
    """Get audit trail logs"""
    app.logger.debug('Audit logs API called')
    
    # Update timestamps for realism
    for log in audit_logs[:5]:
        log['time'] = f"{random.randint(1, 5)} min ago"
    
    return jsonify(audit_logs)

# ========================================
# Risk Score Aggregator API Routes
# ========================================

def calculate_aggregated_score(inputs):
    """Calculate aggregated risk score based on inputs"""
    
    # Simulate getting scores from scan IDs
    # In production, this would fetch actual scan results
    
    breakdown = {}
    scores = []
    
    # Generate random scores for each provided input
    if 'email' in inputs:
        breakdown['email'] = random.randint(10, 95)
        scores.append(breakdown['email'])
    if 'url' in inputs:
        breakdown['url'] = random.randint(10, 95)
        scores.append(breakdown['url'])
    if 'network' in inputs:
        breakdown['network'] = random.randint(10, 95)
        scores.append(breakdown['network'])
    if 'attachment' in inputs:
        breakdown['attachment'] = random.randint(10, 95)
        scores.append(breakdown['attachment'])
    if 'ai' in inputs:
        breakdown['ai'] = random.randint(10, 95)
        scores.append(breakdown['ai'])
    if 'image' in inputs:
        breakdown['image'] = random.randint(10, 95)
        scores.append(breakdown['image'])
    
    # Calculate final score (weighted average with some randomness)
    if scores:
        avg_score = sum(scores) / len(scores)
        # Add some randomness to make it interesting
        final_score = min(99, max(1, int(avg_score + random.randint(-5, 5))))
    else:
        final_score = random.randint(20, 80)
    
    # Determine verdict
    if final_score < 30:
        verdict = "SAFE"
    elif final_score < 70:
        verdict = "SUSPICIOUS"
    else:
        verdict = "MALICIOUS"
    
    # Confidence based on number of inputs
    confidence = min(99, 70 + len(scores) * 5 + random.randint(-5, 5))
    
    return {
        'final_score': final_score,
        'verdict': verdict,
        'confidence': confidence,
        'breakdown': breakdown
    }

@app.route('/api/risk/calculate', methods=['POST'])
def api_risk_calculate():
    """Calculate aggregated risk score"""
    app.logger.debug('Risk calculate API called')
    
    global risk_counter
    
    try:
        data = request.json
        app.logger.debug(f'Risk calculation inputs: {data}')
        
        # Calculate score
        result = calculate_aggregated_score(data)
        
        # Store in history
        risk_counter += 1
        history_item = {
            'id': f'AGG-{risk_counter}',
            'email': data.get('email', '—'),
            'url': data.get('url', '—'),
            'network': data.get('network', '—'),
            'attachment': data.get('attachment', '—'),
            'ai': data.get('ai', '—'),
            'image': data.get('image', '—'),
            'final_score': result['final_score'],
            'verdict': result['verdict'],
            'created': datetime.now().strftime('%H:%M:%S')
        }
        
        risk_history.insert(0, history_item)
        
        # Keep only last 50 items
        if len(risk_history) > 50:
            risk_history.pop()
        
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Risk calculation error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/risk/history', methods=['GET'])
def api_risk_history():
    """Get risk aggregation history"""
    app.logger.debug('Risk history API called')
    
    return jsonify(risk_history)

# ========================================
# Browser Extension API Routes
# ========================================

@app.route('/api/scan/url', methods=['POST'])
def api_scan_url():
    """Scan URL from browser extension"""
    global scan_counter
    app.logger.debug('URL scan API called')
    
    try:
        data = request.json
        url = data.get('url', '')
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        app.logger.debug(f'Scanning URL: {url}')
        
        # Simulate ML analysis
        risk_score = random.randint(5, 98)
        
        if risk_score < 30:
            verdict = "SAFE"
            threat_summary = "No threats detected"
        elif risk_score < 70:
            verdict = "SUSPICIOUS"
            threat_summary = "Suspicious patterns detected"
        else:
            verdict = "MALICIOUS"
            threat_summary = "Phishing/Malware detected"
        
        scan_counter += 1
        result = {
            'id': f'SCAN-{scan_counter}',
            'url': url,
            'risk_score': risk_score,
            'verdict': verdict,
            'threat_summary': threat_summary,
            'timestamp': datetime.now().strftime('%H:%M:%S')
        }
        
        # Store in history
        scan_history.insert(0, result)
        
        # Keep only last 50 scans
        if len(scan_history) > 50:
            scan_history.pop()
        
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'URL scan error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/scan/history', methods=['GET'])
def api_scan_history():
    """Get scan history for browser extension"""
    app.logger.debug('Scan history API called')
    
    return jsonify(scan_history)

# ========================================
# Threat Explanation API Routes
# ========================================

@app.route('/api/threat/explain', methods=['POST'])
def api_threat_explain():
    """Generate AI threat explanation"""
    app.logger.debug('Threat explain API called')
    
    try:
        data = request.json
        text = data.get('text', '')
        verdict = data.get('verdict', 'SUSPICIOUS')
        module = data.get('module', 'URL')
        risk_score = int(data.get('risk_score', 50))
        
        app.logger.debug(f'Generating explanation for: {module} threat with risk {risk_score}')
        
        # Determine risk level
        if risk_score >= 70:
            risk_level = "HIGH"
        elif risk_score >= 40:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
        
        # Generate explanation based on verdict and module
        explanations = {
            'MALICIOUS': [
                f"This {module.lower()} exhibits multiple malicious indicators including domain spoofing, suspicious URL patterns, and known phishing signatures.",
                f"ML models detected {random.randint(85, 98)}% similarity to known {verdict.lower()} campaigns.",
                f"URL entropy analysis shows high randomness (score: {random.randint(70, 95)}), typical of automated phishing generation.",
                f"The content contains urgency language and requests for sensitive information, common in phishing attempts.",
                f"Domain was registered {random.randint(1, 14)} days ago, which is highly suspicious for legitimate services."
            ],
            'SUSPICIOUS': [
                f"This {module.lower()} shows several suspicious characteristics but requires additional verification.",
                f"Heuristic analysis found {random.randint(3, 7)} anomalies including brand impersonation and urgency language.",
                f"Domain age is {random.randint(1, 30)} days, which is unusual for legitimate services.",
                f"The URL contains {random.randint(2, 5)} suspicious patterns including excessive subdomains and special characters.",
                f"Content analysis reveals potential social engineering tactics, but confidence is moderate."
            ],
            'SAFE': [
                f"This {module.lower()} appears legitimate with no significant threat indicators detected.",
                f"SSL certificate is valid, domain age is {random.randint(365, 3650)} days, and no blacklist entries found.",
                f"Content analysis shows normal patterns consistent with legitimate communications.",
                f"URL structure follows standard conventions with no unusual encoding or redirection patterns.",
                f"Domain reputation is positive across multiple threat intelligence feeds."
            ]
        }
        
        # Generate risk insights based on risk level
        risk_insights = {
            'HIGH': [
                f"Risk Score: {risk_score}/100 - HIGH RISK",
                f"Primary factors: URL entropy ({random.randint(70, 95)}), suspicious keywords ({random.randint(3, 8)}), domain age ({random.randint(1, 30)} days)",
                f"ML confidence: {random.randint(85, 98)}%",
                f"Multiple threat feeds have flagged this indicator",
                f"Immediate action required to prevent potential compromise"
            ],
            'MEDIUM': [
                f"Risk Score: {risk_score}/100 - MEDIUM RISK",
                f"Key indicators: {random.randint(2, 5)} suspicious patterns detected",
                f"Additional verification recommended before taking action",
                f"Some threat intelligence sources show mixed signals",
                f"Monitor closely and investigate further"
            ],
            'LOW': [
                f"Risk Score: {risk_score}/100 - LOW RISK",
                f"Minimal threat indicators present",
                f"Continue monitoring recommended",
                f"No immediate action required",
                f"Routine scanning sufficient"
            ]
        }
        
        # Generate recommendations based on risk level
        recommendations = {
            'HIGH': [
                "BLOCK immediately - Add to firewall deny list",
                "Alert security team for incident response",
                "Update phishing detection signatures",
                "Scan affected systems for compromise",
                "Notify users if applicable"
            ],
            'MEDIUM': [
                "Monitor closely for 24 hours",
                "Add to watchlist for additional scanning",
                "Verify with secondary detection methods",
                "Consider temporary access restrictions",
                "Document for trend analysis"
            ],
            'LOW': [
                "No immediate action required",
                "Log for trend analysis",
                "Continue routine monitoring",
                "No restrictions needed at this time",
                "Update baseline if new pattern"
            ]
        }
        
        # Select random items from appropriate lists
        explanation_list = explanations.get(verdict, explanations['SUSPICIOUS'])
        risk_list = risk_insights.get(risk_level, risk_insights['MEDIUM'])
        rec_list = recommendations.get(risk_level, recommendations['MEDIUM'])
        
        # Randomize number of items (2-4)
        explanation = explanation_list[:random.randint(2, 4)]
        risk_analysis = risk_list[:random.randint(2, 4)]
        recommendations_list = rec_list[:random.randint(2, 4)]
        
        result = {
            'explanation': explanation,
            'risk_analysis': risk_analysis,
            'recommendations': recommendations_list
        }
        
        app.logger.debug(f'Threat explanation generated successfully')
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f'Threat explain error: {str(e)}')
        return jsonify({'error': str(e)}), 500

# ========================================
# System Architecture API Route
# ========================================

@app.route('/api/system/architecture', methods=['GET'])
def api_system_architecture():
    """Get system architecture data"""
    app.logger.debug('System architecture API called')
    
    # Components data
    components = [
        {"name": "API Gateway", "status": "Active", "icon": "fa-cloud"},
        {"name": "ML Engine", "status": "Running", "icon": "fa-brain"},
        {"name": "Database Cluster", "status": "Connected", "icon": "fa-database"},
        {"name": "Threat Scanner", "status": "Processing", "icon": "fa-search"},
        {"name": "Alert System", "status": "Live", "icon": "fa-bell"}
    ]
    
    # Graph data (random activity)
    graph_data = [random.randint(10, 90) for _ in range(12)]
    
    # Metrics data
    metrics = [
        {"label": "CPU Usage", "value": str(random.randint(20, 95)), "unit": "%", "trend": f"{random.randint(1,10)}%", "trendUp": random.choice([True, False])},
        {"label": "Memory", "value": str(random.randint(30, 90)), "unit": "%", "trend": f"{random.randint(1,10)}%", "trendUp": random.choice([True, False])},
        {"label": "Threat Count", "value": str(random.randint(50, 500)), "unit": "", "trend": str(random.randint(1,50)), "trendUp": random.choice([True, False])},
        {"label": "Active Scans", "value": str(random.randint(5, 50)), "unit": "", "trend": str(random.randint(1,10)), "trendUp": random.choice([True, False])},
        {"label": "ML Accuracy", "value": str(round(random.uniform(95, 99.5), 1)), "unit": "%", "trend": f"{random.randint(1,5)/10}%", "trendUp": True},
        {"label": "API Latency", "value": str(random.randint(50, 300)), "unit": "ms", "trend": f"{random.randint(5,50)}ms", "trendUp": random.choice([True, False])},
        {"label": "Database QPS", "value": str(random.randint(500, 2000)), "unit": "/s", "trend": f"{random.randint(10,100)}", "trendUp": random.choice([True, False])},
        {"label": "Alert Rate", "value": str(random.randint(10, 100)), "unit": "/min", "trend": f"{random.randint(1,20)}", "trendUp": random.choice([True, False])},
        {"label": "Model Version", "value": f"v{random.randint(2,3)}.{random.randint(0,5)}.{random.randint(0,9)}", "unit": "", "trend": "latest", "trendUp": True},
        {"label": "Queue Size", "value": str(random.randint(0, 50)), "unit": "", "trend": str(random.randint(1,10)), "trendUp": random.choice([True, False])},
        {"label": "Error Rate", "value": str(round(random.uniform(0.01, 0.5), 2)), "unit": "%", "trend": f"{round(random.uniform(0.01, 0.1), 2)}%", "trendUp": random.choice([True, False])},
        {"label": "Uptime", "value": str(round(random.uniform(99.9, 99.99), 2)), "unit": "%", "trend": "stable", "trendUp": True}
    ]
    
    # Table data
    table_data = [
        {"module": "Email Scanner", "status": "OK", "latency": f"{random.randint(50, 200)}ms", "risk": random.choice(["Low", "Low", "Medium"]), "time": f"{random.randint(1,10)}s ago"},
        {"module": "URL Intel", "status": "OK", "latency": f"{random.randint(30, 150)}ms", "risk": random.choice(["Low", "Low", "Medium"]), "time": f"{random.randint(1,10)}s ago"},
        {"module": "Network Scanner", "status": random.choice(["OK", "Warning"]), "latency": f"{random.randint(200, 500)}ms", "risk": random.choice(["Low", "Medium", "High"]), "time": f"{random.randint(1,10)}s ago"},
        {"module": "ML Engine", "status": "OK", "latency": f"{random.randint(150, 300)}ms", "risk": random.choice(["Low", "Low", "Medium"]), "time": f"{random.randint(1,10)}s ago"},
        {"module": "Database", "status": random.choice(["OK", "Warning", "Critical"]), "latency": f"{random.randint(100, 1000)}ms", "risk": random.choice(["Low", "Medium", "High"]), "time": f"{random.randint(1,10)}s ago"},
        {"module": "Alert System", "status": "OK", "latency": f"{random.randint(20, 100)}ms", "risk": "Low", "time": f"{random.randint(1,10)}s ago"}
    ]
    
    result = {
        'components': components,
        'graph': graph_data,
        'metrics': metrics,
        'table': table_data
    }
    
    return jsonify(result)

# ========================================
# Model Management API Routes
# ========================================

@app.route('/api/model/feedback', methods=['POST'])
def api_model_feedback():
    """Submit feedback for model training"""
    global feedback_counter
    app.logger.debug('Model feedback API called')
    
    try:
        data = request.json
        url = data.get('url')
        label = data.get('label')
        
        if not url or not label:
            return jsonify({'error': 'URL and label are required'}), 400
        
        feedback_counter += 1
        new_feedback = {
            'id': f'FB-{feedback_counter}',
            'url': url,
            'label': label,
            'status': 'pending',
            'created': 'Just now'
        }
        
        feedback_queue.insert(0, new_feedback)
        
        # Keep only last 50 items
        if len(feedback_queue) > 50:
            feedback_queue.pop()
        
        return jsonify({'success': True, 'feedback': new_feedback})
        
    except Exception as e:
        app.logger.error(f'Feedback error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/model/retrain', methods=['POST'])
def api_model_retrain():
    """Trigger model retraining"""
    app.logger.debug('Model retrain API called')
    
    try:
        # Simulate retraining process
        # In production, this would trigger actual ML retraining
        
        return jsonify({
            'success': True,
            'message': 'Retraining started',
            'estimated_time': '2-3 minutes'
        })
        
    except Exception as e:
        app.logger.error(f'Retrain error: {str(e)}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/model/versions', methods=['GET'])
def api_model_versions():
    """Get model version history"""
    app.logger.debug('Model versions API called')
    
    return jsonify(model_versions)

@app.route('/api/model/queue', methods=['GET'])
def api_model_queue():
    """Get feedback queue"""
    app.logger.debug('Model queue API called')
    
    return jsonify(feedback_queue)

@app.route('/api/model/stats', methods=['GET'])
def api_model_stats():
    """Get model statistics"""
    app.logger.debug('Model stats API called')
    
    pending_count = len([f for f in feedback_queue if f['status'] == 'pending'])
    
    return jsonify({
        'feedback_count': len(feedback_queue),
        'pending_count': pending_count,
        'last_retrain': '2 hours ago'
    })

# ========================================
# Existing API Routes
# ========================================

@app.route('/api/system-status', methods=['GET'])
def api_system_status():
    return jsonify({
        'status': 'success',
        'data': {
            'ai_models_loaded': 5,
            'database_connected': True,
            'threat_feeds': 3,
            'live_monitoring': True
        }
    })

@app.route('/api/threat-stats', methods=['GET'])
def api_threat_stats():
    return jsonify({
        'status': 'success',
        'data': {
            'total_scans': 24847,
            'malicious': 1342,
            'suspicious': 2128,
            'safe': 21377,
            'ai_detected': 2456
        }
    })

@app.route('/api/recent-alerts', methods=['GET'])
def api_recent_alerts():
    return jsonify({
        'status': 'success',
        'data': {
            'alerts': [
                {'title': 'Critical phishing kit detected', 'time': '2 minutes ago', 'severity': 'malicious'},
                {'title': 'Suspicious login attempts', 'time': '15 minutes ago', 'severity': 'suspicious'},
                {'title': 'Model update completed', 'time': '1 hour ago', 'severity': 'safe'}
            ]
        }
    })

# ========================================
# Helper Functions
# ========================================

def generate_scan_results():
    """Generate simulated scan results"""
    return {
        'total': random.randint(1000, 50000),
        'malicious': random.randint(100, 5000),
        'suspicious': random.randint(100, 5000),
        'safe': random.randint(1000, 40000),
        'ai': random.randint(50, 3000),
        'domain_age': f'{random.randint(1, 10)} years, {random.randint(1, 11)} months',
        'ssl': random.choice(['Valid', 'Expired', 'Self-Signed']),
        'risk': f'{random.randint(1, 100)}/100',
        'security': random.choice(['Yes', 'No', 'Partial'])
    }

if __name__ == '__main__':
    app.run(debug=True, port=5000)