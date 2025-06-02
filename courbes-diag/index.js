/**
 * Courbes de température et précipitations
 * Affiche l'évolution des températures et précipitations sur une période
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class TemperatureCurve {
    constructor(station = '07481', variable = 'temperature') {
        this.chart = null;
        this.api = new InfoclimatAPI(station);
        this.variable = variable;
        this.init();
    }

    async init() {
        try {
            let data;
            let label, color, bgColor;
            if (this.variable === 'temperature') {
                data = await this.api.getTimeSeriesData();
                label = 'Température (°C)';
                color = 'rgba(255, 99, 132, 1)';
                bgColor = 'rgba(255, 99, 132, 0.2)';
            } else if (this.variable === 'humidite') {
                const raw = await this.api.getClimaticInfos();
                const station = Object.keys(raw.hourly)[0];
                data = raw.hourly[station].map(record => ({
                    date: new Date(record.dh_utc).toLocaleString(),
                    value: parseFloat(record.humidite)
                }));
                label = 'Humidité (%)';
                color = 'rgba(153, 102, 255, 1)';
                bgColor = 'rgba(153, 102, 255, 0.2)';
            } else if (this.variable === 'precipitation') {
                const raw = await this.api.getClimaticInfos();
                const station = Object.keys(raw.hourly)[0];
                data = raw.hourly[station].map(record => ({
                    date: new Date(record.dh_utc).toLocaleString(),
                    value: parseFloat(record.pluie_1h || 0)
                }));
                label = 'Précipitations (mm)';
                color = 'rgba(54, 162, 235, 1)';
                bgColor = 'rgba(54, 162, 235, 0.2)';
            }
            this.createCurve(data, label, color, bgColor);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation des courbes:', error);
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

    createCurve(data, label, color, bgColor) {
        const ctx = document.getElementById('temperatureCurve').getContext('2d');
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.date),
                datasets: [
                    {
                        label: label,
                        data: data.map(d => d.value !== undefined ? d.value : d.temperature),
                        borderColor: color,
                        backgroundColor: bgColor,
                        yAxisID: 'y',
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
                            text: label
                        }
                    }
                }
            }
        });
    }
}

// Initialisation des courbes
window.temperatureCurve = new TemperatureCurve();
