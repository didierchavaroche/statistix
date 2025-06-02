document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    const navLinks = document.querySelectorAll('nav a');
    const sections = document.querySelectorAll('section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link and corresponding section
            link.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });
    
    // Initialize DataBox component if available
    if (window.DataBox && typeof window.DataBox.init === 'function') {
        try {
            window.DataBox.init();
            console.log('DataBox initialized successfully');
            
            // Add DataBox info to settings page
            const settingsContainer = document.querySelector('.settings-container');
            if (settingsContainer) {
                const dataBoxInfo = document.createElement('div');
                dataBoxInfo.className = 'setting-group';
                
                const data = window.DataBox.getData();
                
                dataBoxInfo.innerHTML = `
                    <h3>DataBox</h3>
                    <div class="setting-item">
                        <span>Version:</span>
                        <span>${data.version}</span>
                    </div>
                    <div class="setting-item">
                        <span>Statut:</span>
                        <span>${data.status}</span>
                    </div>
                    <div class="setting-item">
                        <span>Stockage:</span>
                        <span>${data.storage.used} / ${data.storage.total}</span>
                    </div>
                `;
                
                settingsContainer.appendChild(dataBoxInfo);
            }
        } catch (error) {
            console.error('Error initializing DataBox:', error);
        }
    }
    
    // Dark mode toggle
    const darkModeToggle = document.getElementById('dark-mode');
    if (darkModeToggle) {
        // Check if dark mode is saved in localStorage
        const darkMode = localStorage.getItem('darkMode') === 'true';
        darkModeToggle.checked = darkMode;
        if (darkMode) {
            document.body.classList.add('dark-mode');
        }
        
        darkModeToggle.addEventListener('change', () => {
            if (darkModeToggle.checked) {
                document.body.classList.add('dark-mode');
                localStorage.setItem('darkMode', 'true');
            } else {
                document.body.classList.remove('dark-mode');
                localStorage.setItem('darkMode', 'false');
            }
        });
    }
    
    // Sync Now button
    const syncNowBtn = document.getElementById('sync-now');
    const lastSyncText = document.getElementById('last-sync');
    if (syncNowBtn && lastSyncText) {
        syncNowBtn.addEventListener('click', () => {
            // Simulate synchronization
            syncNowBtn.disabled = true;
            syncNowBtn.textContent = 'Synchronisation...';
            
            setTimeout(() => {
                const now = new Date();
                const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} ${now.getHours()}:${now.getMinutes()}`;
                lastSyncText.textContent = `Dernière synchronisation: ${formattedDate}`;
                
                syncNowBtn.disabled = false;
                syncNowBtn.textContent = 'Synchroniser maintenant';
                
                showNotification('Synchronisation terminée avec succès !');
            }, 2000);
        });
    }
    
    // Offline detection
    const offlineBanner = document.getElementById('offline-banner');
    if (offlineBanner) {
        window.addEventListener('online', () => {
            offlineBanner.classList.remove('visible');
        });
        
        window.addEventListener('offline', () => {
            offlineBanner.classList.add('visible');
        });
        
        // Check initial state
        if (!navigator.onLine) {
            offlineBanner.classList.add('visible');
        }
    }
    
    // Create new project modal
    const addProjectBtn = document.getElementById('add-project');
    if (addProjectBtn) {
        addProjectBtn.addEventListener('click', () => {
            const projectName = prompt('Nom du nouveau projet:');
            if (projectName && projectName.trim()) {
                const projectSelect = document.getElementById('project-select');
                const option = document.createElement('option');
                option.value = projectName.toLowerCase().replace(/\s+/g, '-');
                option.textContent = projectName;
                projectSelect.appendChild(option);
                projectSelect.value = option.value;
                
                // Save to localStorage
                saveProject(option.value, projectName);
                
                showNotification('Projet créé avec succès !');
            }
        });
    }
    
    // Create new form
    const createFormBtn = document.getElementById('create-form');
    if (createFormBtn) {
        createFormBtn.addEventListener('click', () => {
            const formName = prompt('Nom du nouveau formulaire:');
            if (formName && formName.trim()) {
                const formsList = document.querySelector('.forms-list');
                const now = new Date();
                const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
                
                const formItem = document.createElement('div');
                formItem.className = 'form-item';
                formItem.innerHTML = `
                    <h3>${formName}</h3>
                    <p>Dernière modification: ${formattedDate}</p>
                    <div class="form-actions">
                        <button class="edit-form">Modifier</button>
                        <button class="view-data">Voir données</button>
                    </div>
                `;
                
                formsList.insertBefore(formItem, createFormBtn);
                
                // Save to localStorage
                saveForm(formName, formattedDate);
                
                showNotification('Formulaire créé avec succès !');
            }
        });
    }
    
    // Add event listeners to edit and view buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-form')) {
            const formName = e.target.closest('.form-item').querySelector('h3').textContent;
            alert(`Modification du formulaire: ${formName}`);
        } else if (e.target.classList.contains('view-data')) {
            const formName = e.target.closest('.form-item').querySelector('h3').textContent;
            alert(`Affichage des données du formulaire: ${formName}`);
        }
    });
    
    // Load data from localStorage
    loadProjects();
    loadForms();

    // --- Gestion avancée du temps ---
    let timerInterval = null;
    let timerStart = null;
    let timerPausedAt = null;
    let timerProject = '';
    let timerComment = '';
    let timerHistory = JSON.parse(localStorage.getItem('timerHistory') || '[]');

    const timerDisplay = document.getElementById('timer-display');
    const startBtn = document.getElementById('start-timer');
    const pauseBtn = document.getElementById('pause-timer');
    const stopBtn = document.getElementById('stop-timer');
    const commentInput = document.getElementById('timer-comment');
    const projectSelect = document.getElementById('project-select');
    const historyTable = document.getElementById('history-table').querySelector('tbody');
    const exportBtn = document.getElementById('export-csv');
    const statsContent = document.getElementById('stats-content');

    function updateTimerDisplay(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const s = String(totalSeconds % 60).padStart(2, '0');
        timerDisplay.textContent = `${h}:${m}:${s}`;
    }

    function resetTimer() {
        updateTimerDisplay(0);
        timerStart = null;
        timerPausedAt = null;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        stopBtn.disabled = true;
    }

    function saveHistory() {
        localStorage.setItem('timerHistory', JSON.stringify(timerHistory));
    }

    function renderHistory() {
        historyTable.innerHTML = '';
        if (timerHistory.length === 0) {
            historyTable.innerHTML = '<tr><td colspan="5">Aucune session enregistrée.</td></tr>';
        } else {
            timerHistory.slice().reverse().forEach((item, idx) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td>${item.date}</td><td>${item.project}</td><td>${item.duration}</td><td>${item.comment || ''}</td><td><button class="delete-session" data-idx="${timerHistory.length-1-idx}">Supprimer</button></td>`;
                historyTable.appendChild(tr);
            });
        }
    }

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-session')) {
            const idx = parseInt(e.target.getAttribute('data-idx'));
            timerHistory.splice(idx, 1);
            saveHistory();
            renderHistory();
            renderStats();
        }
    });

    function renderStats() {
        if (timerHistory.length === 0) {
            statsContent.textContent = "Aucune donnée pour l'instant.";
            return;
        }
        const stats = {};
        timerHistory.forEach(item => {
            if (!stats[item.project]) stats[item.project] = 0;
            // Convert duration "hh:mm:ss" to seconds
            const [h, m, s] = item.duration.split(':').map(Number);
            stats[item.project] += h*3600 + m*60 + s;
        });
        let html = '<ul>';
        for (const [project, seconds] of Object.entries(stats)) {
            const h = Math.floor(seconds/3600);
            const m = Math.floor((seconds%3600)/60);
            const s = seconds%60;
            html += `<li><b>${project}</b> : ${h}h ${m}m ${s}s</li>`;
        }
        html += '</ul>';
        statsContent.innerHTML = html;
    }

    exportBtn.addEventListener('click', () => {
        if (timerHistory.length === 0) return alert('Aucune session à exporter.');
        let csv = 'Date,Projet,Durée,Commentaire\n';
        timerHistory.forEach(item => {
            csv += `"${item.date}","${item.project}","${item.duration}","${item.comment || ''}"
`;
        });
        const blob = new Blob([csv], {type: 'text/csv'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'historique_temps.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    let timerTimeout = null;
    function notifyPause() {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('CustomTools', { body: 'Vous travaillez depuis 1h, pensez à faire une pause !' });
        }
    }

    startBtn.addEventListener('click', () => {
        if (!projectSelect.value) {
            alert('Sélectionnez un projet !');
            return;
        }
        timerStart = Date.now();
        timerProject = projectSelect.options[projectSelect.selectedIndex].text;
        timerComment = commentInput.value;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        stopBtn.disabled = false;
        timerInterval = setInterval(() => {
            updateTimerDisplay(Date.now() - timerStart);
        }, 1000);
        // Notification de pause après 1h
        if (timerTimeout) clearTimeout(timerTimeout);
        timerTimeout = setTimeout(notifyPause, 3600000);
    });

    pauseBtn.addEventListener('click', () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
            timerPausedAt = Date.now();
            pauseBtn.disabled = true;
            startBtn.disabled = false;
        }
        if (timerTimeout) clearTimeout(timerTimeout);
    });

    stopBtn.addEventListener('click', () => {
        if (!timerStart) return;
        let end = timerPausedAt || Date.now();
        let durationMs = end - timerStart;
        updateTimerDisplay(durationMs);
        // Sauvegarde dans l'historique
        const now = new Date();
        const dateStr = `${now.getDate().toString().padStart(2,'0')}/${(now.getMonth()+1).toString().padStart(2,'0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
        const [h, m, s] = [Math.floor(durationMs/3600000), Math.floor((durationMs%3600000)/60000), Math.floor((durationMs%60000)/1000)];
        const durationStr = `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
        timerHistory.push({date: dateStr, project: timerProject, duration: durationStr, comment: commentInput.value});
        saveHistory();
        renderHistory();
        renderStats();
        resetTimer();
        if (timerInterval) clearInterval(timerInterval);
        if (timerTimeout) clearTimeout(timerTimeout);
    });

    // Initialisation
    renderHistory();
    renderStats();
    resetTimer();

    // Gestion des onglets Statistiques (diagrammes)
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    if (tabButtons.length && tabContents.length) {
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Désactiver tous les onglets
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.style.display = 'none');

                // Activer l'onglet sélectionné
                button.classList.add('active');
                const tabId = button.getAttribute('data-tab');
                document.getElementById(`tab-${tabId}`).style.display = 'block';
            });
        });
    }

    const startInput = document.getElementById('start-date');
    const endInput = document.getElementById('end-date');
    const updateBtn = document.getElementById('update-period');
    if (startInput && endInput && updateBtn) {
        updateBtn.addEventListener('click', () => {
            const start = startInput.value;
            const end = endInput.value;
            if (window.ombrothermicDiagram) window.ombrothermicDiagram.updatePeriod(start, end);
            if (window.temperatureHistogram) window.temperatureHistogram.updatePeriod(start, end);
            if (window.scatterPlot) window.scatterPlot.updatePeriod(start, end);
            if (window.temperatureCurve) window.temperatureCurve.updatePeriod(start, end);
        });
    }

    const variableSelect = document.getElementById('variable-select');
    const updateVarBtn = document.getElementById('update-variable');
    const scatterYSelect = document.getElementById('scatter-y-select');
    if (variableSelect && updateVarBtn) {
        updateVarBtn.addEventListener('click', () => {
            const variable = variableSelect.value;
            const scatterY = scatterYSelect ? scatterYSelect.value : 'humidite';
            if (window.ombrothermicDiagram) window.ombrothermicDiagram.updateVariable(variable);
            if (window.temperatureHistogram) window.temperatureHistogram.updateVariable(variable);
            if (window.scatterPlot) window.scatterPlot.updateVariable(scatterY);
            if (window.temperatureCurve) window.temperatureCurve.updateVariable(variable);
        });
    }
});

// Notification function
function showNotification(message) {
    // Check if the browser supports notifications
    if ('Notification' in window) {
        // Check if permission is granted
        if (Notification.permission === 'granted') {
            new Notification('CustomTools', { body: message });
        } else if (Notification.permission !== 'denied') {
            // Request permission
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification('CustomTools', { body: message });
                }
            });
        }
    }
    
    // Fallback for browsers that don't support notifications
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }, 100);
}

// LocalStorage functions
function saveProject(id, name) {
    const projects = JSON.parse(localStorage.getItem('projects') || '{}');
    projects[id] = {
        name: name,
        createdAt: new Date().toISOString()
    };
    localStorage.setItem('projects', JSON.stringify(projects));
}

function loadProjects() {
    const projectSelect = document.getElementById('project-select');
    if (!projectSelect) return;
    
    const projects = JSON.parse(localStorage.getItem('projects') || '{}');
    const options = Array.from(projectSelect.querySelectorAll('option')).slice(1); // Skip the default option
    
    // Remove any existing options other than the default
    options.forEach(option => {
        option.remove();
    });
    
    // Add options from localStorage
    Object.entries(projects).forEach(([id, project]) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
}

function saveForm(name, date) {
    const forms = JSON.parse(localStorage.getItem('forms') || '[]');
    forms.push({
        name: name,
        lastModified: date,
        createdAt: new Date().toISOString()
    });
    localStorage.setItem('forms', JSON.stringify(forms));
}

function loadForms() {
    const formsList = document.querySelector('.forms-list');
    const createFormBtn = document.getElementById('create-form');
    if (!formsList || !createFormBtn) return;
    
    const forms = JSON.parse(localStorage.getItem('forms') || '[]');
    
    // Remove any existing form items
    const formItems = formsList.querySelectorAll('.form-item');
    formItems.forEach(item => {
        item.remove();
    });
    
    // Add forms from localStorage
    forms.forEach(form => {
        const formItem = document.createElement('div');
        formItem.className = 'form-item';
        formItem.innerHTML = `
            <h3>${form.name}</h3>
            <p>Dernière modification: ${form.lastModified}</p>
            <div class="form-actions">
                <button class="edit-form">Modifier</button>
                <button class="view-data">Voir données</button>
            </div>
        `;
        
        formsList.insertBefore(formItem, createFormBtn);
    });
} 