import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { ArrowLeft, Clock, MapPin, Phone, Navigation, Package, CheckCircle } from 'lucide-react';

// Fix Leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <svg viewBox="0 0 25 40" width="25" height="40">
        <path d="M12.5 40 2.94 21.6448C1.47 18.8224 0 16 0 12.5a12.5 12.5 0 0 1 25 0c0 3.5-1.47 6.3224-2.94 9.1448z" 
            fill="${color}" stroke="#fff" stroke-width="2"/>
        <circle cx="12.5" cy="12.5" r="4" fill="#fff"/>
      </svg>
    `,
    iconSize: [25, 40],
    iconAnchor: [12.5, 40],
    popupAnchor: [0, -40],
  });
};

const userIcon = createCustomIcon('#0ea5e9'); // Cyan
const pharmacyIcon = createCustomIcon('#10b981'); // Green

// Routing component with red line and distance markers
function DeliveryRoute({ userLocation, pharmacy, onRouteFound }) {
  const map = useMap();
  const routingControlRef = React.useRef(null);
  const markersRef = React.useRef([]);
  
  useEffect(() => {
    if (!map || !userLocation || !pharmacy) {
      console.log('⚠️ Missing requirements for routing:', { map: !!map, userLocation: !!userLocation, pharmacy: !!pharmacy });
      return;
    }

    console.log('🗺️ Initializing route from', userLocation, 'to', pharmacy);
    
    try {
      // Clean up existing control if any
      if (routingControlRef.current) {
        try {
          map.removeControl(routingControlRef.current);
        } catch (e) {
          console.warn('Could not remove existing control:', e);
        }
        routingControlRef.current = null;
      }

      // Create new routing control
      const routingControl = L.Routing.control({
        waypoints: [
          L.latLng(userLocation.latitude, userLocation.longitude),
          L.latLng(pharmacy.latitude, pharmacy.longitude)
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        lineOptions: {
          styles: [{ color: '#ef4444', weight: 5, opacity: 0.8 }] // Red line
        },
        createMarker: () => null,
        show: false,
        fitSelectedRoutes: true,
      });

      routingControl.on('routesfound', function(e) {
        console.log('✅ Route found!');
        const routes = e.routes;
        const summary = routes[0].summary;
        const coordinates = routes[0].coordinates;
        
        const distanceKm = (summary.totalDistance / 1000).toFixed(2);
        const timeMinutes = Math.round(summary.totalTime / 60);
        
        console.log(`📏 Distance: ${distanceKm} km, Time: ${timeMinutes} mins`);
        
        if (onRouteFound) {
          onRouteFound({ distance: distanceKm, time: timeMinutes });
        }
        
        // Clear previous markers
        markersRef.current.forEach(marker => {
          try {
            map.removeLayer(marker);
          } catch (e) {}
        });
        markersRef.current = [];
        
        // Add distance markers along the route
        const totalPoints = coordinates.length;
        const markerInterval = Math.floor(totalPoints / 3);
        
        if (markerInterval > 0) {
          for (let i = markerInterval; i < totalPoints - markerInterval; i += markerInterval) {
            const point = coordinates[i];
            const segmentTime = Math.round((i / totalPoints) * timeMinutes);
            
            const distanceMarker = L.divIcon({
              className: 'distance-marker',
              html: `
                <div style="
                  background: #3b82f6;
                  color: white;
                  padding: 4px 8px;
                  border-radius: 12px;
                  font-size: 11px;
                  font-weight: 600;
                  white-space: nowrap;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                  border: 2px solid white;
                ">
                  ${segmentTime} min
                </div>
              `,
              iconSize: [50, 24],
              iconAnchor: [25, 12],
            });
            
            try {
              const marker = L.marker([point.lat, point.lng], {
                icon: distanceMarker,
                interactive: false
              }).addTo(map);
              
              markersRef.current.push(marker);
            } catch (e) {
              console.warn('Could not add marker:', e);
            }
          }
        }
      });

      routingControl.on('routingerror', function(e) {
        console.error('❌ Routing error:', e);
      });

      routingControl.addTo(map);
      routingControlRef.current = routingControl;
      
    } catch (error) {
      console.error('❌ Error initializing routing:', error);
    }
    
    return () => {
      console.log('🧹 Cleaning up routing control');
      
      // Clean up markers
      markersRef.current.forEach(marker => {
        try {
          if (map && marker) {
            map.removeLayer(marker);
          }
        } catch (e) {}
      });
      markersRef.current = [];
      
      // Clean up routing control
      if (routingControlRef.current && map) {
        try {
          map.removeControl(routingControlRef.current);
        } catch (e) {
          console.warn('Could not remove control on cleanup:', e);
        }
        routingControlRef.current = null;
      }
    };
  }, [map, userLocation?.latitude, userLocation?.longitude, pharmacy?.latitude, pharmacy?.longitude, onRouteFound]);
  
  return null;
}

export default function DeliveryTracking() {
  const navigate = useNavigate();
  const [requestData, setRequestData] = useState(null);
  const [acceptedStore, setAcceptedStore] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [routeInfo, setRouteInfo] = useState({ distance: '0', time: 0 });

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('pharmafast_request');
      const savedResp = sessionStorage.getItem('pharmafast_response');
      
      console.log('📦 Delivery Tracking - Loading data...');
      console.log('Request data:', saved);
      console.log('Response data:', savedResp);
      
      if (saved) {
        const data = JSON.parse(saved);
        setRequestData(data);
        console.log('✅ Request data loaded:', data);
        
        if (data.delivery.latitude && data.delivery.longitude) {
          const userLoc = {
            latitude: data.delivery.latitude,
            longitude: data.delivery.longitude
          };
          setUserLocation(userLoc);
          console.log('📍 User location:', userLoc);
        } else {
          console.warn('⚠️ No user location coordinates found');
        }
        
        // Get accepted store from response
        if (savedResp) {
          try {
            const resp = JSON.parse(savedResp);
            console.log('📥 Response object:', resp);
            
            if (resp.stores && Array.isArray(resp.stores)) {
              console.log('🏪 All stores:', resp.stores);
              const accepted = resp.stores.find(s => s.status === 'accepted');
              
              if (accepted) {
                console.log('✅ Accepted store found:', accepted);
                console.log('🏥 Pharmacy coordinates:', accepted.latitude, accepted.longitude);
                setAcceptedStore(accepted);
              } else {
                console.warn('⚠️ No accepted store found, using first store');
                // Fallback: use first store and mark as accepted
                if (resp.stores.length > 0) {
                  const firstStore = { ...resp.stores[0], status: 'accepted' };
                  console.log('Using first store:', firstStore);
                  setAcceptedStore(firstStore);
                }
              }
            } else {
              console.error('❌ No stores array in response');
            }
          } catch (err) {
            console.error('❌ Error parsing response:', err);
          }
        } else {
          console.warn('⚠️ No response data found in sessionStorage');
        }
      } else {
        console.error('❌ No request data found, redirecting...');
        navigate('/user/pharmafast');
      }
    } catch (e) {
      console.error('❌ Error loading delivery tracking:', e);
      navigate('/user/pharmafast');
    }
  }, [navigate]);

  const handleRouteFound = (info) => {
    setRouteInfo(info);
  };

  if (!requestData || !acceptedStore || !userLocation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-12 h-12 text-cyan-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Loading delivery details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/user/pharmafast/pharmastore')}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Track Your Order</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Delivery Status Card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <Package className="w-8 h-8 text-green-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">Order is being prepared</h2>
              <p className="text-sm text-gray-600">Arriving in {routeInfo.time} mins</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">{routeInfo.time}</div>
              <div className="text-xs text-gray-500">Min</div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
          <MapContainer
            center={[userLocation.latitude, userLocation.longitude]}
            zoom={14}
            className="w-full h-[400px]"
            scrollWheelZoom={true}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* User location marker */}
            <Marker position={[userLocation.latitude, userLocation.longitude]} icon={userIcon}>
              <Popup>
                <div className="text-sm">
                  <strong className="text-cyan-600">📍 Your Location</strong>
                  <p className="text-xs text-gray-600 mt-1">
                    {requestData.delivery.address}
                  </p>
                </div>
              </Popup>
            </Marker>
            
            {/* Pharmacy marker */}
            <Marker position={[acceptedStore.latitude, acceptedStore.longitude]} icon={pharmacyIcon}>
              <Popup>
                <div className="text-sm">
                  <strong className="text-green-600">🏥 {acceptedStore.name}</strong>
                  <p className="text-xs text-gray-600 mt-1">{acceptedStore.address}</p>
                </div>
              </Popup>
            </Marker>
            
            {/* Red route line */}
            <DeliveryRoute 
              userLocation={userLocation} 
              pharmacy={acceptedStore}
              onRouteFound={handleRouteFound}
            />
          </MapContainer>
        </div>

        {/* Pharmacy Details */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{acceptedStore.name}</h3>
              <div className="mt-2 space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{acceptedStore.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{acceptedStore.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-red-500" />
                  <span className="font-medium text-red-600">{routeInfo.distance} km away • {routeInfo.time} mins • ⭐ {acceptedStore.rating}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
          <div className="space-y-2">
            {requestData.items.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.name} x {item.quantity || 1}</span>
                <span className="text-gray-900 font-medium">₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-gray-200 flex justify-between font-semibold">
              <span>Total</span>
              <span className="text-cyan-600">₹{requestData.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Timeline */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Delivery Status</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Order Accepted</div>
                <div className="text-xs text-gray-500">Pharmacy confirmed your order</div>
              </div>
              <div className="text-xs text-gray-500">{new Date().toLocaleTimeString()}</div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Preparing Order</div>
                <div className="text-xs text-gray-500">Your medicines are being packed</div>
              </div>
            </div>
            
            <div className="flex items-start gap-3 opacity-50">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <Navigation className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Out for Delivery</div>
                <div className="text-xs text-gray-500">Delivery person will pick up soon</div>
              </div>
            </div>
            
            <div className="flex items-start gap-3 opacity-50">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">Delivered</div>
                <div className="text-xs text-gray-500">Order will be delivered to you</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pb-6">
          <button
            onClick={() => window.open(`tel:${acceptedStore.phone}`)}
            className="flex-1 py-3 rounded-xl border-2 border-cyan-600 text-cyan-600 font-medium hover:bg-cyan-50 transition-colors"
          >
            Call Pharmacy
          </button>
          <button
            onClick={() => navigate('/user/pharmafast/pharmastore')}
            className="flex-1 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-medium transition-colors"
          >
            Back to Orders
          </button>
        </div>
      </div>
    </div>
  );
}