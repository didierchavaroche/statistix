// Gestion des onglets Statistiques
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tabContents.forEach(tc => tc.style.display = 'none');
        document.getElementById('tab-' + btn.dataset.tab).style.display = 'block';
    });
});

// Diagramme Ombrothermique (exemple fictif)
const ombroCtx = document.getElementById('ombrothermicChart').getContext('2d');
const ombrothermicChart = new Chart(ombroCtx, {
    type: 'line',
    data: {
        labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
        datasets: [
            {
                label: 'Température (°C)',
                data: [2, 3, 7, 12, 16, 20, 23, 22, 18, 13, 7, 3],
                borderColor: 'rgba(255,99,132,1)',
                backgroundColor: 'rgba(255,99,132,0.2)',
                yAxisID: 'y',
            },
            {
                label: 'Précipitations (mm)',
                data: [50, 40, 45, 55, 60, 70, 65, 60, 55, 60, 55, 50],
                borderColor: 'rgba(54,162,235,1)',
                backgroundColor: 'rgba(54,162,235,0.2)',
                yAxisID: 'y1',
            }
        ]
    },
    options: {
        responsive: true,
        interaction: { mode: 'index', intersect: false },
        stacked: false,
        plugins: {
            title: {
                display: true,
                text: 'Diagramme Ombrothermique (exemple)'
            }
        },
        scales: {
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: { display: true, text: 'Température (°C)' }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                title: { display: true, text: 'Précipitations (mm)' }
            }
        }
    }
});

// Courbe de température moyenne (exemple fictif)
const tempCtx = document.getElementById('temperatureChart').getContext('2d');
const temperatureChart = new Chart(tempCtx, {
    type: 'line',
    data: {
        labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
        datasets: [
            {
                label: 'Température moyenne (°C)',
                data: [2, 3, 7, 12, 16, 20, 23, 22, 18, 13, 7, 3],
                borderColor: 'rgba(255,159,64,1)',
                backgroundColor: 'rgba(255,159,64,0.2)',
                fill: true
            }
        ]
    },
    options: {
        responsive: true,
        plugins: {
            title: {
                display: true,
                text: 'Courbe de température moyenne (exemple)'
            }
        },
        scales: {
            y: {
                title: { display: true, text: 'Température (°C)' }
            }
        }
    }
}); 