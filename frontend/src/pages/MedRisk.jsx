import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { MapPin, Navigation, Phone, Clock, AlertCircle, Activity, Ambulance } from 'lucide-react';
import { authContext } from '../context/AuthContext';
import medrisk2 from "../assets/images/medrisk2.jpg";

// Fix Leaflet default marker icons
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
      <div style="
        background: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">
        <div style="
          width: 10px;
          height: 10px;
          background: white;
          border-radius: 50%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const userIcon = createCustomIcon('#ef4444'); // Red
const hospitalIcon = createCustomIcon('#10b981'); // Green
const selectedHospitalIcon = createCustomIcon('#3b82f6'); // Blue

// Routing Machine Component
function RoutingMachine({ userLocation, hospital }) {
  const map = L.useMap();
  const routingControlRef = React.useRef(null);

  useEffect(() => {
    if (!map || !userLocation || !hospital) return;

    try {
      if (routingControlRef.current) {
        try {
          map.removeControl(routingControlRef.current);
        } catch (e) {}
        routingControlRef.current = null;
      }

      const routingControl = L.Routing.control({
        waypoints: [
          L.latLng(userLocation.latitude, userLocation.longitude),
          L.latLng(hospital.latitude, hospital.longitude)
        ],
        routeWhileDragging: false,
        addWaypoints: false,
        lineOptions: {
          styles: [{ color: '#3b82f6', weight: 4, opacity: 0.7 }]
        },
        createMarker: () => null,
        show: false,
        fitSelectedRoutes: true,
      });

      routingControl.addTo(map);
      routingControlRef.current = routingControl;
    } catch (error) {
      console.error('Routing error:', error);
    }

    return () => {
      if (routingControlRef.current && map) {
        try {
          map.removeControl(routingControlRef.current);
        } catch (e) {}
        routingControlRef.current = null;
      }
    };
  }, [map, userLocation, hospital]);

  return null;
}

// Fit bounds component
function FitBounds({ bounds }) {
  const map = L.useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, bounds]);
  return null;
}


export default function MedRisk() {
  const { user } = useContext(authContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [state, setState] = useState("waiting"); // waiting | dispatched
  const [userLocation, setUserLocation] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [emergencyType, setEmergencyType] = useState("cardiac");
  const [customEmergency, setCustomEmergency] = useState("");
  const [ambulanceId] = useState(`AMB-${Math.floor(Math.random() * 9000) + 1000}`);
  const [eta, setEta] = useState(null);
  
  const isHospitalPage = location.pathname === '/user/medrisk/hospital';

  // Get user's live location
  const getUserLocation = () => {
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          setUserLocation(location);
          fetchNearbyHospitals(location);
          setLoadingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location. Please enable location services.');
          setLoadingLocation(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setLoadingLocation(false);
    }
  };

  // Fetch nearby hospitals (mock data with realistic structure)
  const fetchNearbyHospitals = (location) => {
    // Mock 5 nearby hospitals
    const mockHospitals = [
      {
        id: '1',
        name: 'City General Hospital',
        address: '123 Main St, Medical District',
        latitude: location.latitude + 0.01,
        longitude: location.longitude + 0.01,
        rating: 4.5,
        phone: '+1-555-0101',
        distance: '1.2 km'
      },
      {
        id: '2',
        name: 'Metro Emergency Center',
        address: '456 Oak Ave, Downtown',
        latitude: location.latitude - 0.015,
        longitude: location.longitude + 0.02,
        rating: 4.7,
        phone: '+1-555-0102',
        distance: '1.8 km'
      },
      {
        id: '3',
        name: 'Regional Medical Hospital',
        address: '789 Pine Rd, Westside',
        latitude: location.latitude + 0.02,
        longitude: location.longitude - 0.015,
        rating: 4.3,
        phone: '+1-555-0103',
        distance: '2.3 km'
      },
      {
        id: '4',
        name: 'Community Health Center',
        address: '321 Elm St, Eastside',
        latitude: location.latitude - 0.02,
        longitude: location.longitude - 0.01,
        rating: 4.6,
        phone: '+1-555-0104',
        distance: '2.7 km'
      },
      {
        id: '5',
        name: 'University Hospital',
        address: '654 Maple Dr, University District',
        latitude: location.latitude + 0.025,
        longitude: location.longitude + 0.025,
        rating: 4.8,
        phone: '+1-555-0105',
        distance: '3.1 km'
      }
    ];
    setHospitals(mockHospitals);
  };

  // Calculate ETA based on distance
  const calculateETA = (distance) => {
    const distanceNum = parseFloat(distance);
    const avgSpeed = 40; // km/h average speed for ambulance
    const timeInHours = distanceNum / avgSpeed;
    const timeInMinutes = Math.ceil(timeInHours * 60);
    return timeInMinutes;
  };

  const handleConfirmDispatch = () => {
    if (!selectedHospital) {
      alert('Please select a hospital first');
      return;
    }
    const estimatedTime = calculateETA(selectedHospital.distance);
    setEta(estimatedTime);
    setState('dispatched');
  };

  // ETA countdown
  useEffect(() => {
    let t;
    if (state === 'dispatched' && eta > 0) {
      t = setInterval(() => {
        setEta((e) => (e > 0 ? e - 1 : 0));
      }, 60000); // Decrease every minute
    }
    return () => t && clearInterval(t);
  }, [state, eta]);

  const patientName = user?.name || 'Patient';

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={medrisk2} alt="MedRisk" className="object-contain w-12 h-12" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">MedRisk Emergency</h1>
                <p className="text-sm text-gray-600">Patient: {patientName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-red-600 animate-pulse" />
              <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-semibold">
                {state === 'waiting' ? 'EMERGENCY CALL' : 'AMBULANCE EN ROUTE'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {state === 'dispatched' ? (
          <DispatchedView
            eta={eta}
            ambulanceId={ambulanceId}
            hospital={selectedHospital}
            userLocation={userLocation}
            emergencyType={emergencyType}
            customEmergency={customEmergency}
          />
        ) : isHospitalPage ? (
          <HospitalSelectionView
            patientName={patientName}
            emergencyType={emergencyType}
            userLocation={userLocation}
            loadingLocation={loadingLocation}
            hospitals={hospitals}
            selectedHospital={selectedHospital}
            setSelectedHospital={setSelectedHospital}
            onConfirm={handleConfirmDispatch}
          />
        ) : (
          <EmergencyFormView
            patientName={patientName}
            emergencyType={emergencyType}
            setEmergencyType={setEmergencyType}
            customEmergency={customEmergency}
            setCustomEmergency={setCustomEmergency}
            getUserLocation={getUserLocation}
            loadingLocation={loadingLocation}
          />
        )}
      </div>
    </div>
  );
}

// Emergency Form View (Main Page)
function EmergencyFormView({
  patientName,
  emergencyType,
  setEmergencyType,
  customEmergency,
  setCustomEmergency,
  getUserLocation,
  loadingLocation
}) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <AlertCircle className="w-8 h-8 text-red-600" />
          <h2 className="text-2xl font-bold text-gray-900">Emergency Details</h2>
        </div>

        <div className="space-y-6">
          {/* Patient Info */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-xs text-blue-600 font-semibold mb-2">PATIENT NAME</div>
            <div className="text-xl font-bold text-gray-900">{patientName}</div>
          </div>

          {/* Emergency Type */}
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="text-xs text-red-600 font-semibold mb-2">EMERGENCY TYPE</div>
            <select
              value={emergencyType}
              onChange={(e) => setEmergencyType(e.target.value)}
              className="w-full bg-white border border-red-300 rounded-lg px-4 py-3 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="cardiac">❤️ Cardiac Emergency</option>
              <option value="accident">🚗 Accident</option>
              <option value="stroke">🧠 Stroke</option>
              <option value="breathing">🫁 Breathing Problem</option>
              <option value="other">⚠️ Other</option>
            </select>
            {emergencyType === 'other' && (
              <input
                type="text"
                value={customEmergency}
                onChange={(e) => setCustomEmergency(e.target.value)}
                placeholder="Describe emergency"
                className="mt-3 w-full bg-white border border-red-300 rounded-lg px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            )}
          </div>

          {/* Location Button */}
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-xs text-green-600 font-semibold mb-3">ENABLE LOCATION TO FIND NEARBY HOSPITALS</div>
            <button
              onClick={getUserLocation}
              disabled={loadingLocation}
              className="w-full py-4 rounded-lg bg-green-600 hover:bg-green-700 text-white text-lg font-bold flex items-center justify-center gap-3 transition-colors disabled:bg-green-400 shadow-lg"
            >
              <Navigation className="w-6 h-6" />
              {loadingLocation ? 'Getting Location...' : 'Enable Live Location'}
            </button>
            <p className="text-xs text-gray-600 mt-3 text-center">
              We'll use your location to find the nearest hospitals and dispatch an ambulance
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Hospital Selection View (Hospital Page)
function HospitalSelectionView({
  patientName,
  emergencyType,
  userLocation,
  loadingLocation,
  hospitals,
  selectedHospital,
  setSelectedHospital,
  onConfirm
}) {
  if (loadingLocation) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-900">Getting your location...</p>
          <p className="text-sm text-gray-600 mt-2">Finding nearest hospitals</p>
        </div>
      </div>
    );
  }

  if (!userLocation) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <p className="text-lg font-semibold text-gray-900">Location Required</p>
          <p className="text-sm text-gray-600 mt-2">Please enable location to find nearby hospitals</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Info Bar */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Ambulance className="w-6 h-6" />
            <div>
              <div className="font-bold">Patient: {patientName}</div>
              <div className="text-sm text-blue-100">Emergency: {emergencyType}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-100">Hospitals Found</div>
            <div className="text-2xl font-bold">{hospitals.length}</div>
          </div>
        </div>
      </div>

      {/* Map and Hospitals */}
      {userLocation && hospitals.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
              <h3 className="font-bold flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Nearby Hospitals Map
              </h3>
            </div>
            <MapContainer
              center={[userLocation.latitude, userLocation.longitude]}
              zoom={13}
              className="w-full h-[400px]"
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* User location marker */}
              <Marker position={[userLocation.latitude, userLocation.longitude]} icon={userIcon}>
                <Popup>
                  <div className="text-sm">
                    <strong className="text-red-600">📍 Your Location</strong>
                    <p className="text-xs text-gray-600 mt-1">{patientName}</p>
                  </div>
                </Popup>
              </Marker>
              
              {/* Hospital markers */}
              {hospitals.map((hospital) => (
                <Marker
                  key={hospital.id}
                  position={[hospital.latitude, hospital.longitude]}
                  icon={selectedHospital?.id === hospital.id ? selectedHospitalIcon : hospitalIcon}
                >
                  <Popup>
                    <div className="text-sm min-w-[200px]">
                      <strong className="text-gray-900">{hospital.name}</strong>
                      <p className="text-xs text-gray-600 mt-1">{hospital.address}</p>
                      <div className="mt-2 space-y-1 text-xs">
                        <p>📞 {hospital.phone}</p>
                        <p>⭐ Rating: {hospital.rating}</p>
                        <p>📍 Distance: {hospital.distance}</p>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
              
              {/* Show route if hospital selected */}
              {selectedHospital && <RoutingMachine userLocation={userLocation} hospital={selectedHospital} />}
              
              {/* Fit bounds */}
              <FitBounds bounds={[
                [userLocation.latitude, userLocation.longitude],
                ...hospitals.map(h => [h.latitude, h.longitude])
              ]} />
            </MapContainer>
          </div>

          {/* Hospital List */}
          <div className="space-y-3">
            <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Ambulance className="w-5 h-5 text-red-600" />
                Select Hospital ({hospitals.length})
              </h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {hospitals.map((hospital) => (
                  <button
                    key={hospital.id}
                    onClick={() => setSelectedHospital(hospital)}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      selectedHospital?.id === hospital.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 bg-white'
                    }`}
                  >
                    <div className="font-semibold text-sm text-gray-900">{hospital.name}</div>
                    <div className="text-xs text-gray-600 mt-1">{hospital.address}</div>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className="flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        {hospital.distance}
                      </span>
                      <span>⭐ {hospital.rating}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Confirm Button */}
            <button
              onClick={onConfirm}
              disabled={!selectedHospital}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Ambulance className="w-5 h-5" />
              Confirm Dispatch
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DispatchedView({ eta, ambulanceId, hospital, userLocation, emergencyType, customEmergency }) {
  if (!hospital || !userLocation) return null;

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl shadow-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Ambulance className="w-8 h-8 animate-pulse" />
              <h2 className="text-2xl font-bold">AMBULANCE DISPATCHED!</h2>
            </div>
            <p className="text-red-100">Emergency response en route to your location</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-red-100">Estimated Arrival</div>
            <div className="text-4xl font-bold">{eta} min</div>
          </div>
        </div>
      </div>

      {/* Map View */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
          <h3 className="font-bold flex items-center gap-2">
            <Navigation className="w-5 h-5" />
            Live Route Tracking
          </h3>
        </div>
        <MapContainer
          center={[userLocation.latitude, userLocation.longitude]}
          zoom={13}
          className="w-full h-[500px]"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* User location */}
          <Marker position={[userLocation.latitude, userLocation.longitude]} icon={userIcon}>
            <Popup>
              <div className="text-sm">
                <strong className="text-red-600">📍 Your Location</strong>
                <p className="text-xs text-gray-600 mt-1">Emergency: {emergencyType}</p>
              </div>
            </Popup>
          </Marker>
          
          {/* Hospital */}
          <Marker position={[hospital.latitude, hospital.longitude]} icon={selectedHospitalIcon}>
            <Popup>
              <div className="text-sm">
                <strong className="text-blue-600">🏥 {hospital.name}</strong>
                <p className="text-xs text-gray-600 mt-1">{hospital.address}</p>
              </div>
            </Popup>
          </Marker>
          
          {/* Route */}
          <RoutingMachine userLocation={userLocation} hospital={hospital} />
          
          {/* Fit bounds */}
          <FitBounds bounds={[
            [userLocation.latitude, userLocation.longitude],
            [hospital.latitude, hospital.longitude]
          ]} />
        </MapContainer>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Ambulance Info */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Ambulance className="w-5 h-5 text-red-600" />
            Ambulance Details
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-600">Ambulance ID</span>
              <span className="font-semibold text-gray-900">{ambulanceId}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-600">Emergency Type</span>
              <span className="font-semibold text-gray-900">{emergencyType}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-600">Distance</span>
              <span className="font-semibold text-gray-900">{hospital.distance}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600">ETA</span>
              <span className="font-bold text-red-600 text-lg">{eta} minutes</span>
            </div>
          </div>
        </div>

        {/* Hospital Info */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Destination Hospital
          </h3>
          <div className="space-y-3">
            <div>
              <div className="text-sm text-gray-600">Hospital Name</div>
              <div className="font-semibold text-gray-900 mt-1">{hospital.name}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Address</div>
              <div className="text-sm text-gray-900 mt-1">{hospital.address}</div>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <div className="text-sm text-gray-600">Rating</div>
                <div className="font-semibold text-gray-900 mt-1">⭐ {hospital.rating}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Phone</div>
                <div className="font-semibold text-gray-900 mt-1">{hospital.phone}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-xl py-4 font-semibold transition-colors">
          <Phone className="w-5 h-5" />
          Call Ambulance
        </button>
        <button className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-4 font-semibold transition-colors">
          <Phone className="w-5 h-5" />
          Call Hospital
        </button>
        <button className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white rounded-xl py-4 font-semibold transition-colors">
          <Navigation className="w-5 h-5" />
          Share Location
        </button>
      </div>
    </div>
  );
}
