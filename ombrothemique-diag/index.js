/**
 * Diagramme Ombrothermique (Nuage de points)
 * 
 * abscice : Température moyenne mensuelle (°C)
 * ordonnees : Précipitations mensuelles (mm)
 */

import { InfoclimatAPI } from '../infoclimat-api/index.js';

class OmbrothermicDiagram {
    constructor() {
        this.chart = null;
        this.api = new InfoclimatAPI();
        this.init();
    }

    async init() {
        try {
            const data = await this.api.getMonthlyData();
            this.createChart(data);
        } catch (error) {
            console.error('Erreur lors de l\'initialisation du diagramme:', error);
        }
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
new OmbrothermicDiagram();
