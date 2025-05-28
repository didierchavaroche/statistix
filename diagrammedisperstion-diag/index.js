/**
 * Diagramme de dispersion
 * Affiche la relation entre l'humidité et la température
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class ScatterPlot {
    constructor() {
        this.chart = null;
        this.api = new InfoclimatAPI();
        this.init();
    }

    async init() {
        try {
            const data = await this.api.getHumidityTemperatureData();
            this.createScatterPlot(data);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation du diagramme de dispersion:', error);
        }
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

// Initialisation du diagramme de dispersion
new ScatterPlot();