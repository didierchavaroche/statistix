/** 
 * Classe pour interagir avec l'API Infoclimat
 */

class InfoclimatAPI {
  constructor() {
    this.token = '';

    this.nbCols = 0;
    this.metadata = null;
    this.types = null;
    this.table = [];
  }

  // Initialisation de la clé API
  init(token) {
    this.token = token;
  }

  // Méthode pour obtenir les infos d'une station au format JSON ou CSV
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
    
      for (let i = 1; i < lines.length; i++) { // On saute l'entête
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

  // Fonction utilitaire pour traiter chaque ligne CSV
  forEachCSVLine(csvData, callback) {
    const lines = csvData.split('\n');
    for (let i = 1; i < lines.length; i++) { // On saute l'entête
      const line = lines[i].trim();
      if (line) {
        const values = line.split(';');
        callback(values, i - 1);
      }
    }
  }
}

export { InfoclimatAPI };