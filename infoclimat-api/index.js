/** 
 * Classe pour interagir avec l'API Infoclimat via le proxy PHP
 */

class InfoclimatAPI {
  constructor(station = '07481', start = '2025-01-26', end = '2025-03-06') {
    this.station = station;
    this.start = start;
    this.end = end;
    this.token = 'qD0fmzbbugXoV78NwHLGuqEIjdYStvJN3lhZYZYPZylWN7dJxA';
  }

  setStation(station) {
    this.station = station;
  }

  setPeriod(start, end) {
    this.start = start;
    this.end = end;
  }

  // Utilise le proxy PHP local
  async getClimaticInfos() {
    const url = `/Statistix/statistix/infoclimat-proxy.php?station=${this.station}&start=${this.start}&end=${this.end}&token=${this.token}`;
    try {
      const response = await fetch(url, { method: 'GET' });
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
      throw error;
    }
  }

  // Pour le diagramme ombrothermique (moyennes mensuelles)
  async getMonthlyData() {
    const data = await this.getClimaticInfos();
    const station = Object.keys(data.hourly)[0];
    const monthlyData = {};
    data.hourly[station].forEach(record => {
      const date = new Date(record.dh_utc);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { temperature: [], precipitation: [] };
      }
      monthlyData[monthKey].temperature.push(parseFloat(record.temperature));
      monthlyData[monthKey].precipitation.push(parseFloat(record.pluie_1h || 0));
    });
    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      temperature: data.temperature.reduce((a, b) => a + b, 0) / data.temperature.length,
      precipitation: data.precipitation.reduce((a, b) => a + b, 0) * 24 * 30 // mm/mois
    }));
  }

  // Pour l'histogramme (toutes les températures)
  async getTemperatureData() {
    const data = await this.getClimaticInfos();
    const station = Object.keys(data.hourly)[0];
    return data.hourly[station].map(record => ({
      temperature: parseFloat(record.temperature)
    }));
  }

  // Pour le diagramme de dispersion (température/humidité)
  async getHumidityTemperatureData() {
    const data = await this.getClimaticInfos();
    const station = Object.keys(data.hourly)[0];
    return data.hourly[station].map(record => ({
      temperature: parseFloat(record.temperature),
      humidity: parseFloat(record.humidite)
    }));
  }

  // Pour les courbes (température et précipitations dans le temps)
  async getTimeSeriesData() {
    const data = await this.getClimaticInfos();
    const station = Object.keys(data.hourly)[0];
    return data.hourly[station].map(record => ({
      date: new Date(record.dh_utc).toLocaleString(),
      temperature: parseFloat(record.temperature),
      precipitation: parseFloat(record.pluie_1h || 0)
    }));
  }

  async getPrecipitationData() {
    const data = await this.getClimaticInfos();
    const station = Object.keys(data.hourly)[0];
    return data.hourly[station].map(record => ({
      precipitation: parseFloat(record.pluie_1h || 0)
    }));
  }

  async getVariableData(variable) {
    const data = await this.getClimaticInfos();
    const station = Object.keys(data.hourly)[0];
    return data.hourly[station].map(record => ({
      value: parseFloat(record[variable] || 0)
    }));
  }
}

export { InfoclimatAPI };