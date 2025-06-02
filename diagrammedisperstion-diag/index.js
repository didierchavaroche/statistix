/**
 * Diagramme de dispersion
 * Affiche la relation entre l'humidité et la température
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

let selectedScatterY = 'humidite'; // Valeur par défaut

class ScatterPlot {
    constructor(station = '07481', variableY = 'humidite') {
        this.chart = null;
        this.api = new InfoclimatAPI(station);
        this.variableY = variableY;
        this.init();
    }

    async init() {
        try {
            // X = température, Y = variableY
            const data = await this.api.getClimaticInfos();
            const station = Object.keys(data.hourly)[0];
            const points = data.hourly[station].map(record => ({
                x: parseFloat(record.temperature),
                y: parseFloat(record[this.variableY] || 0)
            }));
            this.createScatterPlot(points);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation du diagramme de dispersion:', error);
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

    updateVariable(variableY) {
        this.variableY = variableY;
        selectedScatterY = variableY;
        this.init();
    }

    createScatterPlot(data) {
        const ctx = document.getElementById('scatterPlot').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Relation Humidité-Température',
                    data: data.map(d => ({
                        x: d.temperature,
                        y: d.humidity
                    })),
                    backgroundColor: 'rgba(153, 102, 255, 0.5)',
                    borderColor: 'rgba(153, 102, 255, 1)',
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
                            text: 'Température (°C)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Humidité (%)'
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Température: ${context.parsed.x.toFixed(1)}°C, Humidité: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                }
            }
        });
    }
}

window.scatterPlot = new ScatterPlot();