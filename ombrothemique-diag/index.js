/**
 * Diagramme Ombrothermique (Nuage de points)
 * 
 * abscice : Température moyenne mensuelle (°C)
 * ordonnees : Précipitations mensuelles (mm)
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class OmbrothermicDiagram {
    constructor(station = '07481', variable = 'temperature') {
        this.chart = null;
        this.api = new InfoclimatAPI(station);
        this.variable = variable;
        this.init();
    }

    async init() {
        try {
            let data;
            if (this.variable === 'temperature' || this.variable === 'precipitation') {
                data = await this.api.getMonthlyData();
            } else if (this.variable === 'humidite') {
                data = await this.api.getVariableData('humidite');
            }
            this.createChart(data);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation du diagramme:', error);
        }
    }

    updateStation(newStation) {
        this.api.setStation(newStation);
        this.init();
    }

    updatePeriod(start, end) {
        this.api.setPeriod(start, end);
        this.init();
    }

    updateVariable(variable) {
        if (variable !== 'temperature' && variable !== 'precipitation') {
            alert('Le diagramme ombrothermique affiche toujours Température et Précipitations.');
            return;
        }
        this.variable = variable;
        this.init();
    }

    createChart(data) {
        const ctx = document.getElementById('ombrothermicChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Données climatiques',
                    data: data.map(d => ({
                        x: d.temperature,
                        y: d.precipitation
                    })),
                    backgroundColor: 'rgba(54, 162, 235, 0.5)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: 'Température moyenne (°C)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Précipitations (mm)'
                        }
                    }
                }
            }
        });
    }
}

// Initialisation du diagramme
window.ombrothermicDiagram = new OmbrothermicDiagram();
