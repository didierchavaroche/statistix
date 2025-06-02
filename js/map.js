document.addEventListener('DOMContentLoaded', () => {
    // Check if map section is active
    const mapSection = document.getElementById('map');
    if (!mapSection) return;

    // Variables to store map data
    let map = null;
    let userMarker = null;
    let markers = [];
    
    // Initialize map when the map tab is clicked
    const mapLink = document.querySelector('nav a[href="#map"]');
    if (mapLink) {
        mapLink.addEventListener('click', initMap);
    }
    
    // Initialize map if map section is active by default
    if (mapSection.classList.contains('active')) {
        initMap();
    }
    
    // Button handlers
    const locateMeBtn = document.getElementById('locate-me');
    const addMarkerBtn = document.getElementById('add-marker');
    
    if (locateMeBtn) {
        locateMeBtn.addEventListener('click', getUserLocation);
    }
    
    if (addMarkerBtn) {
        addMarkerBtn.addEventListener('click', () => {
            const markerName = prompt('Nom du point:');
            if (markerName && markerName.trim()) {
                // Create a marker at the center of the map or user's location
                const position = userMarker ? userMarker.getLatLng() : map.getCenter();
                addMarker(position, markerName);
                
                showNotification(`Point "${markerName}" ajouté à la carte`);
            }
        });
    }
    
    // Initialize map
    function initMap() {
        // Check if map is already initialized
        if (map) return;
        
        // Create map placeholder
        const mapPlaceholder = document.getElementById('map-placeholder');
        if (!mapPlaceholder) return;
        
        // Clear map placeholder
        mapPlaceholder.innerHTML = '';
        
        // Check if Leaflet library is available
        if (typeof L === 'undefined') {
            // Load Leaflet library dynamically
            loadScript('https://unpkg.com/leaflet@1.7.1/dist/leaflet.js')
                .then(() => {
                    loadCSS('https://unpkg.com/leaflet@1.7.1/dist/leaflet.css')
                        .then(() => {
                            createMap(mapPlaceholder);
                        });
                });
        } else {
            createMap(mapPlaceholder);
        }
    }
    
    // Create map
    function createMap(container) {
        // Create map
        map = L.map(container, {
            center: [46.603354, 1.888334], // Centre de la France
            zoom: 6 // Zoom out pour voir toute la France
        });
        
        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
        
        // Load markers from localStorage
        loadMarkers();
        
        // Get user location
        getUserLocation();

        // Charger et afficher les vraies stations météo
        fetch('stations.json')
          .then(res => res.json())
          .then(stations => {
            const stationMarkers = [];
            stations.forEach(station => {
              const marker = L.marker([station.lat, station.lng]).addTo(map);
              marker.bindPopup(`<b>${station.name}</b><br>Code: ${station.id}`);
              marker.on('click', () => {
                onStationSelected(station.id);
              });
              stationMarkers.push([station.lat, station.lng]);
            });
            // Centre et zoom sur toutes les stations
            if (stationMarkers.length) {
              map.fitBounds(stationMarkers, {padding: [30, 30]});
            }
          });
    }
    
    // Get user location
    function getUserLocation() {
        if (!map) return;
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    
                    // Move map to user location
                    map.setView([lat, lng], 15);
                    
                    // Add or update user marker
                    if (userMarker) {
                        userMarker.setLatLng([lat, lng]);
                    } else {
                        // Create user marker with custom icon
                        const userIcon = L.divIcon({
                            className: 'user-marker',
                            html: '<div class="user-marker-icon"></div>',
                            iconSize: [24, 24],
                            iconAnchor: [12, 12]
                        });
                        
                        userMarker = L.marker([lat, lng], {
                            icon: userIcon,
                            zIndexOffset: 1000
                        }).addTo(map);
                        
                        userMarker.bindPopup('<b>Votre position</b>');
                    }
                    
                    userMarker.openPopup();
                    
                    // Add user location styles if not already added
                    if (!document.getElementById('user-marker-style')) {
                        const style = document.createElement('style');
                        style.id = 'user-marker-style';
                        style.textContent = `
                            .user-marker-icon {
                                width: 24px;
                                height: 24px;
                                background-color: var(--primary-color);
                                border: 3px solid white;
                                border-radius: 50%;
                                box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
                            }
                            
                            .user-marker-icon::after {
                                content: '';
                                position: absolute;
                                top: 50%;
                                left: 50%;
                                width: 8px;
                                height: 8px;
                                background-color: white;
                                border-radius: 50%;
                                transform: translate(-50%, -50%);
                            }
                        `;
                        document.head.appendChild(style);
                    }
                },
                (error) => {
                    console.error('Error getting user location:', error);
                    showNotification('Impossible de récupérer votre position');
                }
            );
        } else {
            showNotification('La géolocalisation n\'est pas supportée par votre navigateur');
        }
    }
    
    // Add marker to map
    function addMarker(position, name) {
        if (!map) return;
        
        // Create marker
        const marker = L.marker(position).addTo(map);
        marker.bindPopup(`<b>${name}</b>`);
        marker.openPopup();
        
        // Store marker data
        const markerData = {
            id: Date.now().toString(),
            name: name,
            lat: position.lat,
            lng: position.lng
        };
        
        // Add to markers array
        markers.push({
            marker: marker,
            data: markerData
        });
        
        // Save to localStorage
        saveMarkers();
        
        // Add marker events
        marker.on('click', () => {
            marker.openPopup();
            // Synchronise les diagrammes avec l'ID du marker
            onStationSelected(markerData.id);
        });
        
        marker.on('contextmenu', (e) => {
            if (confirm(`Supprimer le point "${name}" ?`)) {
                removeMarker(markerData.id);
            }
        });
    }
    
    // Remove marker
    function removeMarker(id) {
        // Find marker index
        const index = markers.findIndex(m => m.data.id === id);
        if (index === -1) return;
        
        // Remove marker from map
        map.removeLayer(markers[index].marker);
        
        // Remove from markers array
        markers.splice(index, 1);
        
        // Save to localStorage
        saveMarkers();
        
        showNotification('Point supprimé');
    }
    
    // Save markers to localStorage
    function saveMarkers() {
        const markersData = markers.map(m => m.data);
        localStorage.setItem('mapMarkers', JSON.stringify(markersData));
    }
    
    // Load markers from localStorage
    function loadMarkers() {
        if (!map) return;
        
        const markersData = JSON.parse(localStorage.getItem('mapMarkers') || '[]');
        
        // Clear current markers
        markers.forEach(m => {
            map.removeLayer(m.marker);
        });
        markers = [];
        
        // Add markers from localStorage
        markersData.forEach(data => {
            const position = L.latLng(data.lat, data.lng);
            const marker = L.marker(position).addTo(map);
            marker.bindPopup(`<b>${data.name}</b>`);
            
            // Add to markers array
            markers.push({
                marker: marker,
                data: data
            });
            
            // Add marker events
            marker.on('click', () => {
                marker.openPopup();
                // Synchronise les diagrammes avec l'ID du marker
                onStationSelected(data.id);
            });
            
            marker.on('contextmenu', (e) => {
                if (confirm(`Supprimer le point "${data.name}" ?`)) {
                    removeMarker(data.id);
                }
            });
        });
    }
    
    // Helper function to load script
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    
    // Helper function to load CSS
    function loadCSS(href) {
        return new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.onload = resolve;
            link.onerror = reject;
            document.head.appendChild(link);
        });
    }
    
    // Fonction pour synchroniser les diagrammes
    function onStationSelected(stationId) {
        if (window.ombrothermicDiagram) window.ombrothermicDiagram.updateStation(stationId);
        if (window.temperatureHistogram) window.temperatureHistogram.updateStation(stationId);
        if (window.scatterPlot) window.scatterPlot.updateStation(stationId);
        if (window.temperatureCurve) window.temperatureCurve.updateStation(stationId);
    }
}); 