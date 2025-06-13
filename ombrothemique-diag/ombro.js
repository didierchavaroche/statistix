// Données exemple (à adapter)
const mois = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const precipitations = [60, 50, 55, 70, 90, 80, 40, 30, 35, 60, 70, 80]; // mm
const temperatures = [5, 6, 9, 12, 16, 20, 23, 22, 18, 13, 8, 5]; // °C

// Calcul du déficit hydrique (précipitations < 2 × température)
const deficit = precipitations.map((p, i) => (p < 2 * temperatures[i] ? p : 0));
const precipOK = precipitations.map((p, i) => (p >= 2 * temperatures[i] ? p : 0));

const ctx = document.getElementById('ombroChart').getContext('2d');
const chart = new Chart(ctx, {
    type: 'bar',
    data: {
        labels: mois,
        datasets: [
            {
                label: 'Précipitations (mm)',
                data: precipOK,
                backgroundColor: 'rgba(100, 180, 255, 0.6)',
                borderColor: 'rgba(100, 180, 255, 1)',
                borderWidth: 1,
                yAxisID: 'y',
                stack: 'Stack 0',
            },
            {
                label: 'Déficit hydrique',
                data: deficit,
                backgroundColor: 'rgba(255, 100, 80, 0.7)',
                borderColor: 'rgba(255, 100, 80, 1)',
                borderWidth: 1,
                yAxisID: 'y',
                stack: 'Stack 0',
            },
            {
                label: 'Température (°C)',
                data: temperatures,
                type: 'line',
                borderColor: '#222',
                backgroundColor: 'rgba(0,0,0,0)',
                yAxisID: 'y1',
                tension: 0.3,
                pointRadius: 3,
                pointBackgroundColor: '#222',
                order: 0
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: true },
            title: {
                display: true,
                text: "Précipitations / déficit hydrique (mm) — Température (°C)",
                font: { size: 16 }
            }
        },
        scales: {
            x: {
                stacked: true,
                title: { display: false }
            },
            y: {
                type: 'linear',
                position: 'left',
                title: { display: true, text: 'Précipitations / déficit hydrique (mm)' },
                beginAtZero: true,
                grid: { color: '#eee' }
            },
            y1: {
                type: 'linear',
                position: 'right',
                title: { display: true, text: 'Température (°C)' },
                beginAtZero: true,
                grid: { drawOnChartArea: false }
            }
        }
    }
}); 