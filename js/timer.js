document.addEventListener('DOMContentLoaded', () => {
    // Check if time section exists
    const timeSection = document.getElementById('time');
    if (!timeSection) return;
    
    // Timer elements
    const timerDisplay = document.getElementById('timer-display');
    const startBtn = document.getElementById('start-timer');
    const pauseBtn = document.getElementById('pause-timer');
    const stopBtn = document.getElementById('stop-timer');
    const projectSelect = document.getElementById('project-select');
    
    // Timer variables
    let startTime = 0;
    let elapsedTime = 0;
    let timerInterval = null;
    let currentProject = null;
    let timeEntries = [];
    
    // Load time entries from localStorage
    loadTimeEntries();
    
    // Timer control event listeners
    if (startBtn) {
        startBtn.addEventListener('click', startTimer);
    }
    
    if (pauseBtn) {
        pauseBtn.addEventListener('click', pauseTimer);
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', stopTimer);
    }
    
    if (projectSelect) {
        projectSelect.addEventListener('change', () => {
            currentProject = projectSelect.value;
            
            // If timer is running, stop it and start a new one for the selected project
            if (timerInterval) {
                pauseTimer();
                if (confirm('Voulez-vous enregistrer cette période pour le projet précédent ?')) {
                    saveTimeEntry();
                }
                resetTimer();
                startTimer();
            }
        });
    }
    
    // Initialize timer display
    if (timerDisplay) {
        updateDisplay(0);
    }
    
    // Timer functions
    function startTimer() {
        if (!projectSelect.value) {
            alert('Veuillez sélectionner un projet');
            return;
        }
        
        currentProject = projectSelect.value;
        
        if (!timerInterval) {
            startTime = Date.now() - elapsedTime;
            timerInterval = setInterval(updateTimer, 1000);
            
            // Update UI
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            stopBtn.disabled = false;
            projectSelect.disabled = true;
        }
    }
    
    function pauseTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
            
            // Update UI
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            stopBtn.disabled = false;
            projectSelect.disabled = false;
        }
    }
    
    function stopTimer() {
        if (elapsedTime > 0) {
            pauseTimer();
            
            // Save time entry
            saveTimeEntry();
            
            // Reset timer
            resetTimer();
            
            // Update UI
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            stopBtn.disabled = true;
            projectSelect.disabled = false;
        }
    }
    
    function resetTimer() {
        elapsedTime = 0;
        updateDisplay(0);
    }
    
    function updateTimer() {
        elapsedTime = Date.now() - startTime;
        updateDisplay(elapsedTime);
    }
    
    function updateDisplay(time) {
        const seconds = Math.floor((time / 1000) % 60);
        const minutes = Math.floor((time / (1000 * 60)) % 60);
        const hours = Math.floor((time / (1000 * 60 * 60)) % 24);
        
        timerDisplay.textContent = `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;
    }
    
    function formatTime(time) {
        return time.toString().padStart(2, '0');
    }
    
    function saveTimeEntry() {
        if (!currentProject || elapsedTime === 0) return;
        
        // Create time entry
        const entry = {
            id: Date.now().toString(),
            project: currentProject,
            duration: elapsedTime,
            startedAt: new Date(startTime).toISOString(),
            endedAt: new Date().toISOString()
        };
        
        // Add to time entries
        timeEntries.push(entry);
        
        // Save to localStorage
        localStorage.setItem('timeEntries', JSON.stringify(timeEntries));
        
        // Show notification
        const hours = Math.floor(elapsedTime / (1000 * 60 * 60));
        const minutes = Math.floor((elapsedTime / (1000 * 60)) % 60);
        const projectName = getProjectName(currentProject);
        
        showNotification(`Temps enregistré: ${hours}h ${minutes}m pour ${projectName}`);
    }
    
    function loadTimeEntries() {
        timeEntries = JSON.parse(localStorage.getItem('timeEntries') || '[]');
    }
    
    function getProjectName(projectId) {
        if (!projectId) return 'Projet inconnu';
        
        if (projectSelect) {
            const option = projectSelect.querySelector(`option[value="${projectId}"]`);
            if (option) {
                return option.textContent;
            }
        }
        
        return projectId;
    }
}); 