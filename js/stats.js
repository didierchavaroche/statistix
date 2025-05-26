// Classe pour interagir avec l'API Infoclimat
class InfoclimatAPI {
  constructor() {
    this.token = '';
    this.nbCols = 0;
    this.metadata = null;
    this.types = null;
    this.table = [];
  }
  init(token) {
    this.token = token;
  }
  async getClimaticInfos(station = '', startDate = '', endDate = '', asCSV = false) {
    if (!this.token) {
      throw new Error('Token API non initialisé. Appelez init(token) d\'abord.');
    }
    const format = asCSV ? 'csv' : 'json';
    const url = `https://www.infoclimat.fr/opendata/?version=2&method=get&format=${format}&stations[]=${station}&start=${startDate}&end=${endDate}&token=${this.token}`;
    const response = await fetch(url, { method: 'GET' });
    if (asCSV) {
      const reponse = await response.text();
      const lines = reponse.split('\n');
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line && !line.startsWith('#')) {
          const values = line.split(';');
          if(this.metadata === null) {
            this.metadata = values;
          } else if (this.types === null) {
            this.types = values;
            if(this.metadata.length != this.types.length) {
              alert("Erreur de format : les métadonnées et les types ne correspondent pas.");
            } else {
              this.nbCols = values.length;
            }
          } else {
            this.table.push(values);
          }
        }
      }
      return "Données chargées";
    } else {
      return response.json();
    }
  }
}

// Clé API Infoclimat (à sécuriser en prod)
const INFOCLIMAT_TOKEN = "qD0fmzbbugXoV78NwHLGuqEljdYStvJN3IhZYZYPZylWN7dJxA";
const api = new InfoclimatAPI();
api.init(INFOCLIMAT_TOKEN);

// Fonction pour charger et afficher les données réelles via le proxy PHP
async function updateChartsFromAPI(station, start, end) {
    try {
        // Appel au proxy PHP local
        const url = `infoclimat-proxy.php?station=${station}&start=${start}&end=${end}&token=${INFOCLIMAT_TOKEN}`;
        const response = await fetch(url);
        const data = await response.json();
        if (!data.hourly || !data.hourly[station] || data.hourly[station].length === 0) {
            alert("Aucune donnée disponible pour cette période/station.");
            return;
        }
        const hourly = data.hourly[station];
        const labels = hourly.map(item => item.dh_utc);
        const temperatures = hourly.map(item => parseFloat(item.temperature));
        const precipitations = hourly.map(item => parseFloat(item.pluie_1h || 0));

        // Met à jour le diagramme ombrothermique
        ombrothermicChart.data.labels = labels;
        ombrothermicChart.data.datasets[0].data = temperatures;
        ombrothermicChart.data.datasets[1].data = precipitations;
        ombrothermicChart.update();

        // Met à jour la courbe de température moyenne
        temperatureChart.data.labels = labels;
        temperatureChart.data.datasets[0].data = temperatures;
        temperatureChart.update();
    } catch (e) {
        alert("Erreur lors de la récupération des données Infoclimat : " + e.message);
    }
}

// Exemple d'appel automatique au chargement de la page (à adapter selon l'UI)
const defaultStation = "ME108";
const defaultStart = "2025-05-24";
const defaultEnd = "2025-05-26";
updateChartsFromAPI(defaultStation, defaultStart, defaultEnd);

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

// Initialisation des graphiques Chart.js (avec données fictives au départ)
const ombroCtx = document.getElementById('ombrothermicChart').getContext('2d');
const ombrothermicChart = new Chart(ombroCtx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [
            {
                label: 'Température (°C)',
                data: [],
                borderColor: 'rgba(255,99,132,1)',
                backgroundColor: 'rgba(255,99,132,0.2)',
                yAxisID: 'y',
            },
            {
                label: 'Précipitations (mm)',
                data: [],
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
                text: 'Diagramme Ombrothermique'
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

const tempCtx = document.getElementById('temperatureChart').getContext('2d');
const temperatureChart = new Chart(tempCtx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [
            {
                label: 'Température moyenne (°C)',
                data: [],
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
                text: 'Courbe de température moyenne'
            }
        },
        scales: {
            y: {
                title: { display: true, text: 'Température (°C)' }
            }
        }
    }
}); 