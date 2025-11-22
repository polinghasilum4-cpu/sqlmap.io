class SQLMapWebInterface {
    constructor() {
        this.isScanning = false;
        this.currentScanType = 'quick';
        this.scanProgress = 0;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Scan type selection
        document.querySelectorAll('.option-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.option-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.currentScanType = card.dataset.type;
            });
        });

        // Set default
        document.querySelector('.option-card[data-type="quick"]').classList.add('active');

        // Level slider
        document.getElementById('level').addEventListener('input', (e) => {
            document.getElementById('levelValue').textContent = `Level ${e.target.value}`;
        });

        // Start scan button
        document.getElementById('startScan').addEventListener('click', () => this.startScan());

        // Clear results button
        document.getElementById('clearResults').addEventListener('click', () => {
            document.getElementById('results').innerHTML = 'Results cleared.';
            this.scanProgress = 0;
            this.updateProgressBar();
        });

        // Enter key support for target URL
        document.getElementById('targetUrl').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startScan();
            }
        });
    }

    log(message, type = 'info') {
        const results = document.getElementById('results');
        const logEntry = document.createElement('div');
        
        switch(type) {
            case 'success':
                logEntry.style.color = '#28a745';
                logEntry.innerHTML = `✅ ${message}`;
                break;
            case 'warning':
                logEntry.style.color = '#ffc107';
                logEntry.innerHTML = `⚠️ ${message}`;
                break;
            case 'error':
                logEntry.style.color = '#dc3545';
                logEntry.innerHTML = `❌ ${message}`;
                break;
            default:
                logEntry.style.color = '#00ff00';
                logEntry.innerHTML = `📝 ${message}`;
        }
        
        results.appendChild(logEntry);
        results.scrollTop = results.scrollHeight;
    }

    async startScan() {
        const targetUrl = document.getElementById('targetUrl').value;
        
        if (!targetUrl) {
            alert('Please enter a target URL');
            return;
        }

        // Validate URL format
        if (!this.isValidUrl(targetUrl)) {
            alert('Please enter a valid URL (include http:// or https://)');
            return;
        }

        this.isScanning = true;
        this.scanProgress = 0;
        this.updateStatus('scanning');
        this.updateProgressBar();
        
        const startBtn = document.getElementById('startScan');
        startBtn.disabled = true;
        startBtn.textContent = '🔄 Scanning...';

        // Clear previous results but keep initial message
        const results = document.getElementById('results');
        results.innerHTML = '';

        this.log(`Starting SQL Injection Scan`, 'info');
        this.log(`Target: ${targetUrl}`, 'info');
        this.log(`Scan Type: ${this.currentScanType}`, 'info');
        this.log(`Time: ${new Date().toLocaleString()}`, 'info');
        this.log(''.padEnd(50, '─'), 'info');

        try {
            await this.simulateSQLMapScan(targetUrl);
        } catch (error) {
            this.log(`Scan failed: ${error.message}`, 'error');
        } finally {
            this.isScanning = false;
            this.updateStatus('ready');
            startBtn.disabled = false;
            startBtn.textContent = '🚀 Start SQL Injection Scan';
        }
    }

    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    async simulateSQLMapScan(targetUrl) {
        const scanSteps = this.generateScanSteps();
        
        for (let i = 0; i < scanSteps.length; i++) {
            if (!this.isScanning) break;
            
            const step = scanSteps[i];
            await this.delay(step.delay);
            
            this.log(step.message, step.type);
            this.scanProgress = ((i + 1) / scanSteps.length) * 100;
            this.updateProgressBar();
            
            // Simulate finding vulnerabilities
            if (step.vulnerability) {
                this.displayVulnerability(step.vulnerability);
            }
        }

        if (this.isScanning) {
            this.displayScanSummary();
        }
    }

    generateScanSteps() {
        const baseSteps = [
            { delay: 800, message: 'Testing connection to target URL', type: 'info' },
            { delay: 600, message: 'Connection established', type: 'success' },
            { delay: 700, message: 'Testing if target is dynamic', type: 'info' },
            { delay: 500, message: 'Target appears to be dynamic', type: 'success' },
            { delay: 900, message: 'Testing parameter: id', type: 'info' },
            { delay: 750, message: 'Testing for SQL injection on parameter: id', type: 'info' },
            { delay: 850, message: 'Testing boolean-based blind SQL injection', type: 'info' },
            { delay: 700, message: 'Testing error-based SQL injection', type: 'info' },
            { delay: 800, message: 'Testing UNION query SQL injection', type: 'info' },
            { delay: 950, message: 'Testing time-based blind SQL injection', type: 'info' },
            { 
                delay: 1200, 
                message: 'Parameter appears to be vulnerable to boolean-based blind SQL injection', 
                type: 'success',
                vulnerability: {
                    type: 'Boolean-based Blind SQL Injection',
                    parameter: 'id',
                    risk: 'high',
                    description: 'The parameter is vulnerable to boolean-based blind SQL injection attacks'
                }
            },
            { delay: 600, message: 'Testing for database type', type: 'info' },
            { delay: 800, message: 'Back-end DBMS: MySQL >= 5.0', type: 'success' },
            { delay: 700, message: 'Fetching database names', type: 'info' },
            { delay: 900, message: 'Retrieved: information_schema', type: 'success' },
            { delay: 650, message: 'Retrieved: mysql', type: 'success' },
            { delay: 750, message: 'Retrieved: testdb', type: 'success' },
            { delay: 800, message: 'Fetching tables for database: testdb', type: 'info' },
            { delay: 950, message: 'Retrieved: users', type: 'success' },
            { delay: 700, message: 'Retrieved: products', type: 'success' },
            { delay: 850, message: 'Retrieved: orders', type: 'success' },
            { delay: 900, message: 'Fetching columns for table: users', type: 'info' },
            { delay: 1100, message: 'Retrieved: id, username, password, email, created_at', type: 'success' },
            { delay: 800, message: 'Attempting to extract data from table: users', type: 'info' },
            { delay: 1200, message: 'Successfully extracted 15 records from users table', type: 'success' }
        ];

        if (this.currentScanType === 'deep') {
            // Add additional steps for deep scan
            baseSteps.push(
                { delay: 1000, message: 'Testing for stored procedures', type: 'info' },
                { delay: 850, message: 'Testing for file system access', type: 'info' },
                { delay: 900, message: 'Testing for operating system access', type: 'info' },
                { delay: 1100, message: 'Testing for registry access', type: 'info' }
            );
        }

        baseSteps.push(
            { delay: 500, message: 'Scan completed successfully!', type: 'success' }
        );

        return baseSteps;
    }

    displayVulnerability(vuln) {
        const results = document.getElementById('results');
        const vulnElement = document.createElement('div');
        vulnElement.className = 'vulnerability-item';
        vulnElement.innerHTML = `
            <strong>🚨 Vulnerability Found</strong>
            <div>Type: ${vuln.type}</div>
            <div>Parameter: ${vuln.parameter}</div>
            <div>Risk: <span class="risk-badge risk-${vuln.risk}">${vuln.risk.toUpperCase()}</span></div>
            <div>Description: ${vuln.description}</div>
        `;
        results.appendChild(vulnElement);
    }

    displayScanSummary() {
        this.log('\n=== Scan Summary ===', 'info');
        this.log('Vulnerable parameters: id', 'warning');
        this.log('Injection types: Boolean-based blind', 'warning');
        this.log('Database: MySQL', 'info');
        this.log('Tables extracted: users, products, orders', 'info');
        this.log('Risk level: HIGH', 'error');
        this.log('Recommendation: Implement input validation and use prepared statements', 'info');
    }

    updateStatus(status) {
        const indicator = document.getElementById('statusIndicator');
        indicator.className = 'status-indicator';
        
        switch(status) {
            case 'ready':
                indicator.classList.add('status-ready');
                break;
            case 'scanning':
                indicator.classList.add('status-scanning');
                break;
            case 'error':
                indicator.classList.add('status-error');
                break;
        }
    }

    updateProgressBar() {
        let progressBar = document.querySelector('.progress-bar');
        if (!progressBar) {
            progressBar = document.createElement('div');
            progressBar.className = 'progress-bar';
            const progressFill = document.createElement('div');
            progressFill.className = 'progress-fill';
            progressBar.appendChild(progressFill);
            document.getElementById('results').parentNode.insertBefore(progressBar, document.getElementById('results'));
        }
        
        const progressFill = progressBar.querySelector('.progress-fill');
        progressFill.style.width = `${this.scanProgress}%`;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.sqlMapInterface = new SQLMapWebInterface();
});

// Export for module usage if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SQLMapWebInterface;
}