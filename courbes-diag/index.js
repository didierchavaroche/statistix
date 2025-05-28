/**
 * Courbes de température et précipitations
 * Affiche l'évolution des températures et précipitations sur une période
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class TemperatureCurve {
    constructor() {
        this.chart = null;
        this.api = new InfoclimatAPI();
        this.init();
    }

    async init() {
        try {
            const data = await this.api.getTimeSeriesData();
            this.createCurve(data);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation des courbes:', error);
        }
    }

    createCurve(data) {
        const ctx = document.getElementById('temperatureCurve').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.date),
                datasets: [
                    {
                        label: 'Température (°C)',
                        data: data.map(d => d.temperature),
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        yAxisID: 'y',
                        tension: 0.4
                    },
                    {
                        label: 'Précipitations (mm)',
                        data: data.map(d => d.precipitation),
                        borderColor: 'rgba(54, 162, 235, 1)',
                        backgroundColor: 'rgba(54, 162, 235, 0.2)',
                        yAxisID: 'y1',
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Température (°C)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Précipitations (mm)'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                }
            }
        });
    }
}

// Initialisation des courbes
new TemperatureCurve();
