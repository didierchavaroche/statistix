/**
 * Histogramme des températures
 * Affiche la distribution des températures sur une période donnée
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class TemperatureHistogram {
    constructor(station = '07481', variable = 'temperature') {
        this.chart = null;
        this.api = new InfoclimatAPI(station);
        this.variable = variable;
        this.init();
    }

    async init() {
        try {
            let data;
            if (this.variable === 'temperature') {
                data = await this.api.getTemperatureData();
            } else if (this.variable === 'humidite') {
                data = await this.api.getHumidityData();
            } else if (this.variable === 'precipitation') {
                data = await this.api.getPrecipitationData();
            }
            this.createHistogram(data);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de l\'histogramme:', error);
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
        this.variable = variable;
        this.init();
    }

    createHistogram(data) {
        const ctx = document.getElementById('temperatureHistogram').getContext('2d');
        let values, label, bgColor, borderColor, xLabel;
        if (this.variable === 'temperature') {
            values = data.map(d => d.temperature);
            label = 'Nombre de jours';
            bgColor = 'rgba(75, 192, 192, 0.5)';
            borderColor = 'rgba(75, 192, 192, 1)';
            xLabel = 'Plage de températures (°C)';
        } else if (this.variable === 'humidite') {
            values = data.map(d => d.humidite);
            label = 'Nombre de jours';
            bgColor = 'rgba(153, 102, 255, 0.5)';
            borderColor = 'rgba(153, 102, 255, 1)';
            xLabel = 'Plage d\'humidité (%)';
        } else if (this.variable === 'precipitation') {
            values = data.map(d => d.precipitation);
            label = 'Nombre de jours';
            bgColor = 'rgba(54, 162, 235, 0.5)';
            borderColor = 'rgba(54, 162, 235, 1)';
            xLabel = 'Plage de précipitations (mm)';
        }
        const min = Math.min(...values);
        const max = Math.max(...values);
        const binCount = 10;
        const binSize = (max - min) / binCount;
        const bins = Array(binCount).fill(0);
        const labels = [];
        for (let i = 0; i < binCount; i++) {
            const binStart = min + (i * binSize);
            const binEnd = binStart + binSize;
            labels.push(`${binStart.toFixed(1)} - ${binEnd.toFixed(1)}`);
            bins[i] = values.filter(v => v >= binStart && v < binEnd).length;
        }
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: bins,
                    backgroundColor: bgColor,
                    borderColor: borderColor,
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
                            text: xLabel
                        }
                    }
                }
            }
        });
    }
}

window.temperatureHistogram = new TemperatureHistogram();
