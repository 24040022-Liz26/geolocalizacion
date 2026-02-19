// ========================================
// GEOLOCALIZACIÓN - JAVASCRIPT
// ========================================

// Inicializar mapa cuando la página cargue
let map;
let marker;
let userLocation = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
  initMap();
  addInteractivity();
  observeElements();
});

// ========================================
// MAPA DE LEAFLET
// ========================================

function initMap() {
  // Ubicación por defecto (Centro de México)
  const defaultLocation = [19.4326, -99.1332];
  
  // Crear mapa
  map = L.map('map').setView(defaultLocation, 13);
  
  // Añadir capa de OpenStreetMap
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);
  
  // Marcador inicial
  marker = L.marker(defaultLocation).addTo(map);
  marker.bindPopup('<b>Ciudad de México</b><br>Ubicación por defecto').openPopup();
  
  // Intentar obtener ubicación del usuario
  getUserLocation();
}

// Obtener ubicación del usuario
function getUserLocation() {
  if ('geolocation' in navigator) {
    const locationInfo = document.getElementById('location-info');
    locationInfo.innerHTML = '<p style="color: #00f2fe;">📍 Obteniendo tu ubicación...</p>';
    
    navigator.geolocation.getCurrentPosition(
      // Éxito
      function(position) {
        userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        
        // Actualizar mapa
        map.setView([userLocation.lat, userLocation.lng], 15);
        marker.setLatLng([userLocation.lat, userLocation.lng]);
        marker.bindPopup('<b>Tu ubicación actual</b>').openPopup();
        
        // Mostrar información
        displayLocationInfo(userLocation);
        
        // Añadir círculo de precisión
        L.circle([userLocation.lat, userLocation.lng], {
          color: '#667eea',
          fillColor: '#667eea',
          fillOpacity: 0.2,
          radius: userLocation.accuracy
        }).addTo(map);
      },
      // Error
      function(error) {
        let errorMsg = 'No se pudo obtener tu ubicación.';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMsg = '❌ Permiso denegado. Por favor, permite el acceso a tu ubicación.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg = '❌ Información de ubicación no disponible.';
            break;
          case error.TIMEOUT:
            errorMsg = '⏱️ Tiempo de espera agotado.';
            break;
        }
        document.getElementById('location-info').innerHTML = 
          `<p style="color: #f5576c;">${errorMsg}</p>`;
      },
      // Opciones
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  } else {
    document.getElementById('location-info').innerHTML = 
      '<p style="color: #f5576c;">❌ Tu navegador no soporta geolocalización.</p>';
  }
}

// Mostrar información de ubicación
function displayLocationInfo(location) {
  const locationInfo = document.getElementById('location-info');
  locationInfo.innerHTML = `
    <h4>📍 Tu Ubicación Detectada</h4>
    <p><strong>Latitud:</strong> ${location.lat.toFixed(6)}°</p>
    <p><strong>Longitud:</strong> ${location.lng.toFixed(6)}°</p>
    <p><strong>Precisión:</strong> ±${Math.round(location.accuracy)} metros</p>
    <p style="margin-top: 10px; color: #84fab0;">✅ Ubicación obtenida exitosamente</p>
  `;
}

// ========================================
// CONTROLES DEL MAPA
// ========================================

function addInteractivity() {
  // Botón: Mi ubicación
  document.getElementById('btn-my-location')?.addEventListener('click', function() {
    if (userLocation) {
      map.setView([userLocation.lat, userLocation.lng], 15);
      marker.openPopup();
    } else {
      getUserLocation();
    }
  });
  
  // Botón: Lugares famosos
  const famousPlaces = [
    { name: 'Ciudad de México', coords: [19.4326, -99.1332] },
    { name: 'Guadalajara', coords: [20.6597, -103.3496] },
    { name: 'Monterrey', coords: [25.6866, -100.3161] },
    { name: 'Cancún', coords: [21.1619, -86.8515] },
    { name: 'Puebla', coords: [19.0414, -98.2063] }
  ];
  
  let placeIndex = 0;
  document.getElementById('btn-random-place')?.addEventListener('click', function() {
    const place = famousPlaces[placeIndex];
    map.setView(place.coords, 13);
    marker.setLatLng(place.coords);
    marker.bindPopup(`<b>${place.name}</b><br>México`).openPopup();
    
    placeIndex = (placeIndex + 1) % famousPlaces.length;
  });
  
  // Botón: Cambiar vista
  let viewType = 'streets';
  document.getElementById('btn-satellite')?.addEventListener('click', function() {
    if (viewType === 'streets') {
      // Cambiar a vista satelital
      map.eachLayer(function(layer) {
        if (layer instanceof L.TileLayer) {
          map.removeLayer(layer);
        }
      });
      
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19
      }).addTo(map);
      
      this.textContent = '🗺️ Vista de Calles';
      viewType = 'satellite';
    } else {
      // Volver a vista de calles
      map.eachLayer(function(layer) {
        if (layer instanceof L.TileLayer) {
          map.removeLayer(layer);
        }
      });
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);
      
      this.textContent = '🛰️ Vista Satélite';
      viewType = 'streets';
    }
  });
  
  // Hacer clic en el mapa
  map.on('click', function(e) {
    const clickedLat = e.latlng.lat;
    const clickedLng = e.latlng.lng;
    
    marker.setLatLng([clickedLat, clickedLng]);
    marker.bindPopup(
      `<b>Ubicación seleccionada</b><br>Lat: ${clickedLat.toFixed(4)}<br>Lng: ${clickedLng.toFixed(4)}`
    ).openPopup();
    
    // Actualizar info
    document.getElementById('location-info').innerHTML = `
      <h4>📍 Ubicación Seleccionada</h4>
      <p><strong>Latitud:</strong> ${clickedLat.toFixed(6)}°</p>
      <p><strong>Longitud:</strong> ${clickedLng.toFixed(6)}°</p>
      <p style="margin-top: 10px; color: #f5576c;">👆 Seleccionada manualmente</p>
    `;
  });
}

// ========================================
// ANIMACIONES DE SCROLL
// ========================================

function observeElements() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
      }
    });
  }, {
    threshold: 0.1
  });
  
  // Observar todas las cards
  document.querySelectorAll('.info-card, .type-card, .app-card, .api-step').forEach(el => {
    observer.observe(el);
  });
}

// ========================================
// SMOOTH SCROLL
// ========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ========================================
// EFECTOS DE HOVER EN TARJETAS
// ========================================

document.querySelectorAll('.type-card, .app-card').forEach(card => {
  card.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-8px) scale(1.02)';
  });
  
  card.addEventListener('mouseleave', function() {
    this.style.transform = '';
  });
});

// ========================================
// INFORMACIÓN ADICIONAL
// ========================================

console.log('%c🌍 Sitio de Geolocalización Cargado', 'color: #667eea; font-size: 20px; font-weight: bold;');
console.log('%cEste sitio demuestra el uso de APIs de geolocalización', 'color: #f5576c; font-size: 14px;');
