/**
 * Histogramme des températures
 * Affiche la distribution des températures sur une période donnée
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class TemperatureHistogram {
    constructor() {
        this.chart = null;
        this.api = new InfoclimatAPI();
        this.init();
    }

    async init() {
        try {
            const data = await this.api.getTemperatureData();
            this.createHistogram(data);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de l\'histogramme:', error);
        }
    }

    createHistogram(data) {
        const ctx = document.getElementById('temperatureHistogram').getContext('2d');
        
        // Calcul des intervalles pour l'histogramme
        const temperatures = data.map(d => d.temperature);
        const min = Math.min(...temperatures);
        const max = Math.max(...temperatures);
        const binCount = 10;
        const binSize = (max - min) / binCount;
        
        const bins = Array(binCount).fill(0);
        const labels = [];
        
        for (let i = 0; i < binCount; i++) {
            const binStart = min + (i * binSize);
            const binEnd = binStart + binSize;
            labels.push(`${binStart.toFixed(1)}°C - ${binEnd.toFixed(1)}°C`);
            
            bins[i] = temperatures.filter(t => t >= binStart && t < binEnd).length;
        }

        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Nombre de jours',
                    data: bins,
                    backgroundColor: 'rgba(75, 192, 192, 0.5)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Nombre de jours'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Plage de températures'
                        }
                    }
                }
            }
        });
    }
}

// Initialisation de l'histogramme
new TemperatureHistogram();
