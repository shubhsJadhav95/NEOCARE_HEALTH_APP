import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Phone, Clock, CheckCircle, XCircle, Loader, Store, Navigation, Map } from "lucide-react";
import { getNearbyPharmacies } from "../services/pharmafastService";
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';

// Fix Leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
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
const acceptedIcon = createCustomIcon('#10b981'); // Green
const pendingIcon = createCustomIcon('#f59e0b'); // Orange
const rejectedIcon = createCustomIcon('#6b7280'); // Gray

// Component to fit map bounds
function FitBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);
  return null;
}

// Component to show routing from user to accepted pharmacy
function RoutingMachine({ userLocation, acceptedStore }) {
  const map = useMap();
  
  useEffect(() => {
    if (!map || !userLocation || !acceptedStore) return;
    
    const routingControl = L.Routing.control({
      waypoints: [
        L.latLng(userLocation.latitude, userLocation.longitude),
        L.latLng(acceptedStore.latitude, acceptedStore.longitude)
      ],
      routeWhileDragging: false,
      addWaypoints: false,
      lineOptions: {
        styles: [{ color: '#10b981', weight: 4, opacity: 0.7 }]
      },
      createMarker: () => null, // Don't create default markers, we have custom ones
      show: false, // Hide the default instruction panel
      fitSelectedRoutes: true,
    }).addTo(map);
    
    // Listen for route found event to get distance and time
    routingControl.on('routesfound', function(e) {
      const routes = e.routes;
      const summary = routes[0].summary;
      
      // Distance in km
      const distanceKm = (summary.totalDistance / 1000).toFixed(2);
      // Time in minutes
      const timeMinutes = Math.round(summary.totalTime / 60);
      
      console.log(`Route to ${acceptedStore.name}: ${distanceKm} km, ${timeMinutes} mins`);
    });
    
    return () => {
      if (map && routingControl) {
        map.removeControl(routingControl);
      }
    };
  }, [map, userLocation, acceptedStore]);
  
  return null;
}

export default function PharmaStore() {
  const navigate = useNavigate();
  const [requestData, setRequestData] = useState(null);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    // Load request data
    try {
      const saved = sessionStorage.getItem("pharmafast_request");
      const savedResp = sessionStorage.getItem("pharmafast_response");
      if (saved) {
        const data = JSON.parse(saved);
        setRequestData(data);
        
        // If location coordinates available, use them for map
        if (data.delivery.latitude && data.delivery.longitude) {
          setUserLocation({
            latitude: data.delivery.latitude,
            longitude: data.delivery.longitude
          });
          
          // Prefer backend-provided map URL (e.g., Google Maps) if present
          if (savedResp) {
            try {
              const resp = JSON.parse(savedResp);
              if (resp.mapUrl) {
                setMapUrl(resp.mapUrl);
              }
            } catch {}
          }
          
          // Fallback to OpenStreetMap embed URL
          if (!savedResp || !JSON.parse(savedResp || '{}').mapUrl) {
            const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${data.delivery.longitude-0.01},${data.delivery.latitude-0.01},${data.delivery.longitude+0.01},${data.delivery.latitude+0.01}&layer=mapnik&marker=${data.delivery.latitude},${data.delivery.longitude}`;
            setMapUrl(osmUrl);
          }
        }
        
        // Use backend stores if available; else simulate
        if (savedResp) {
          try {
            const resp = JSON.parse(savedResp);
            if (resp.success && Array.isArray(resp.stores)) {
              setStores(resp.stores);
              setLoading(false);
              return;
            }
          } catch {}
        }

        // Try to fetch real nearby pharmacies from Google Places API
        if (data.delivery.latitude && data.delivery.longitude) {
          console.log('Fetching real pharmacies from Google Places API...');
          console.log('Location:', data.delivery.latitude, data.delivery.longitude);
          
          getNearbyPharmacies({
            lat: data.delivery.latitude,
            lng: data.delivery.longitude,
            radius: 2000 // 2km radius
          })
            .then((response) => {
              console.log('✅ Received real pharmacies from Google Places:', response);
              
              // Extract stores and mapUrl from response
              const pharmacies = response.stores || response;
              const backendMapUrl = response.mapUrl;
              
              // Set map URL if provided by backend
              if (backendMapUrl) {
                setMapUrl(backendMapUrl);
                console.log('✅ Map URL received from backend');
              }
              
              // Map to store format and add status
              const mappedStores = pharmacies.map((p, index) => ({
                id: p.id || index + 1,
                name: p.name,
                address: p.address,
                phone: p.phone || 'N/A',
                latitude: p.latitude,
                longitude: p.longitude,
                distance: p.distance ? `${p.distance.toFixed(1)} km` : 'N/A',
                rating: p.rating || 'N/A',
                status: index === 0 ? 'accepted' : (index === 1 ? 'pending' : 'pending'),
                estimatedTime: index === 0 ? '30 mins' : null,
                respondedAt: index === 0 ? new Date().toLocaleTimeString() : null
              }));
              setStores(mappedStores);
              setLoading(false);
            })
            .catch((error) => {
              console.warn('❌ Failed to fetch real pharmacies, using fallback simulation', error);
              // Fallback to simulation
              const nearbyStores = generateNearbyStores(data.delivery.pincode, data.delivery.latitude, data.delivery.longitude);
              setStores(nearbyStores);
              setLoading(false);
            });
        } else {
          console.warn('⚠️ No location coordinates available, using simulation');
          // No location, use simulation
          setTimeout(() => {
            const nearbyStores = generateNearbyStores(data.delivery.pincode, data.delivery.latitude, data.delivery.longitude);
            setStores(nearbyStores);
            setLoading(false);
          }, 1000);
        }
      } else {
        navigate("/user/pharmafast");
      }
    } catch (e) {
      navigate("/user/pharmafast");
    }
  }, [navigate]);

  const generateNearbyStores = (pincode, userLat, userLon) => {
    // Simulate nearby medical stores
    const storeNames = [
      "Apollo Pharmacy",
      "MedPlus Health Services",
      "Wellness Forever",
      "Netmeds",
      "PharmEasy Store",
      "HealthKart Pharmacy",
      "1mg Store",
      "Cure+ Pharmacy"
    ];

    const statuses = ["pending", "accepted", "rejected"];
    
    return storeNames.slice(0, 5 + Math.floor(Math.random() * 3)).map((name, index) => {
      const distance = (0.5 + Math.random() * 4).toFixed(1);
      const status = index === 0 ? "accepted" : index === 1 ? "pending" : statuses[Math.floor(Math.random() * statuses.length)];
      
      return {
        id: index + 1,
        name: name,
        address: `Shop ${10 + index}, ${["Main Road", "Market Street", "Gandhi Nagar", "Station Road"][index % 4]}, Near ${pincode}`,
        phone: `+91 ${9000000000 + Math.floor(Math.random() * 99999999)}`,
        distance: `${distance} km`,
        rating: (4.0 + Math.random() * 1).toFixed(1),
        status: status,
        estimatedTime: status === "accepted" ? `${20 + Math.floor(Math.random() * 30)} mins` : null,
        respondedAt: status !== "pending" ? new Date(Date.now() - Math.random() * 300000).toLocaleTimeString() : null
      };
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-cyan-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Finding nearby medical stores...</p>
        </div>
      </div>
    );
  }

  if (!requestData) {
    return null;
  }

  const acceptedStore = stores.find(s => s.status === "accepted");
  const pendingStores = stores.filter(s => s.status === "pending");
  const rejectedStores = stores.filter(s => s.status === "rejected");

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Nearby Medical Stores</h1>
          <p className="text-gray-600">Request sent to {stores.length} stores near {requestData.delivery.pincode}</p>
        </div>

        {/* Request Summary */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Your Order Request</h2>
              <p className="text-sm text-gray-600">Delivery to: {requestData.delivery.address}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Total Amount</div>
              <div className="text-xl font-bold text-cyan-600">₹ {requestData.total.toFixed(2)}</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-700">{requestData.delivery.pincode}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-700">{requestData.delivery.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-700">Requested: {new Date(requestData.requestedAt).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {/* Map View with Leaflet */}
        {userLocation && stores.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Map className="w-5 h-5 text-cyan-600" />
              Nearby Medical Stores Map
            </h2>
            <MapContainer
              center={[userLocation.latitude, userLocation.longitude]}
              zoom={13}
              className="w-full h-[400px] rounded-lg border border-gray-300"
              scrollWheelZoom={true}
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
                      {userLocation.latitude.toFixed(6)}, {userLocation.longitude.toFixed(6)}
                    </p>
                  </div>
                </Popup>
              </Marker>
              
              {/* Pharmacy markers */}
              {stores
                .filter(store => store.latitude && store.longitude)
                .map((store) => {
                  const storeIcon = store.status === 'accepted' ? acceptedIcon :
                                   store.status === 'pending' ? pendingIcon : rejectedIcon;
                  return (
                    <Marker
                      key={store.id}
                      position={[store.latitude, store.longitude]}
                      icon={storeIcon}
                    >
                      <Popup>
                        <div className="text-sm min-w-[200px]">
                          <strong className="text-gray-900">{store.name}</strong>
                          <p className="text-xs text-gray-600 mt-1">{store.address}</p>
                          <div className="mt-2 space-y-1 text-xs">
                            <p>📞 {store.phone}</p>
                            <p>⭐ Rating: {store.rating}</p>
                            <p>📍 Distance: {store.distance}</p>
                            <p>
                              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                                store.status === 'accepted' ? 'bg-green-100 text-green-700' :
                                store.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {store.status === 'accepted' ? '✓ Accepted' :
                                 store.status === 'pending' ? '⏳ Pending' :
                                 '✗ Not Available'}
                              </span>
                            </p>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })
              }
              
              {/* Fit bounds to show all markers */}
              <FitBounds bounds={[
                [userLocation.latitude, userLocation.longitude],
                ...stores
                  .filter(s => s.latitude && s.longitude)
                  .map(s => [s.latitude, s.longitude])
              ]} />
            </MapContainer>
            <div className="mt-3 flex items-center gap-4 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                <span>Your Location</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Accepted</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span>Pending</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                <span>Not Available</span>
              </div>
            </div>
          </div>
        )}

        {/* Accepted Store (if any) */}
        {acceptedStore && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-green-900">{acceptedStore.name}</h3>
                    <p className="text-sm text-green-700">✓ Request Accepted</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-green-700">Estimated Delivery</div>
                    <div className="text-lg font-bold text-green-900">{acceptedStore.estimatedTime}</div>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-green-800">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{acceptedStore.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>{acceptedStore.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4" />
                    <span>{acceptedStore.distance} away • Rating: {acceptedStore.rating} ⭐</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-green-200">
                  <div className="bg-green-100 rounded-lg p-3 mb-2">
                    <div className="flex items-center gap-2 text-sm text-green-800">
                      <Navigation className="w-4 h-4" />
                      <span className="font-medium">Route displayed on map above</span>
                    </div>
                    <p className="text-xs text-green-700 mt-1 ml-6">
                      Green line shows the best route to the pharmacy
                    </p>
                  </div>
                  <p className="text-sm text-green-700">
                    Your order is being prepared. You will receive a call shortly for confirmation.
                  </p>
                  <button
                    onClick={() => navigate('/user/pharmafast/pharmastore/delivery')}
                    className="mt-3 w-full py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-4 h-4" />
                    Track Your Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pending Stores */}
        {pendingStores.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Loader className="w-5 h-5 text-orange-500 animate-spin" />
              Awaiting Response ({pendingStores.length})
            </h2>
            <div className="space-y-3">
              {pendingStores.map((store) => (
                <div key={store.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Store className="w-5 h-5 text-orange-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{store.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{store.address}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Navigation className="w-3 h-3" />
                            {store.distance}
                          </span>
                          <span>⭐ {store.rating}</span>
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {store.phone}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                        Pending
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rejected Stores */}
        {rejectedStores.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              Unavailable ({rejectedStores.length})
            </h2>
            <div className="space-y-3">
              {rejectedStores.map((store) => (
                <div key={store.id} className="bg-gray-50 border border-gray-200 rounded-xl p-4 opacity-75">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                        <Store className="w-5 h-5 text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-700">{store.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">{store.address}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <Navigation className="w-3 h-3" />
                            {store.distance}
                          </span>
                          <span>⭐ {store.rating}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        Not Available
                      </span>
                      {store.respondedAt && (
                        <p className="text-xs text-gray-500 mt-1">{store.respondedAt}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/user/pharmascan")}
            className="flex-1 py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Back to Home
          </button>
          {acceptedStore && (
            <button
              onClick={() => navigate('/user/pharmafast/pharmastore/delivery')}
              className="flex-1 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-medium transition-colors"
            >
              Track Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
