/**
 * ============================================
 * PHARMAFAST SERVICE - Pharmacy Backend Connection
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This file contains functions that connect to the PharmaFast backend service
 * for pharmacy delivery requests and finding nearby pharmacies.
 * 
 * BACKEND CONNECTION POINTS:
 * ⚡ PHARMAFAST BACKEND: http://localhost:8086/api/pharmafast
 * - This is a separate microservice for pharmacy operations
 * - Handles delivery requests and pharmacy location services
 * 
 * HOW IT WORKS:
 * 1. Component calls a function (e.g., submitDeliveryRequest)
 * 2. Function sends request to PharmaFast backend
 * 3. Backend processes request (finds pharmacies, creates delivery order)
 * 4. Returns results to frontend
 * 
 * USAGE:
 * import { submitDeliveryRequest } from './services/pharmafastService';
 * const result = await submitDeliveryRequest(orderData);
 */

import axios from 'axios';

// ⚡ BACKEND URL: PharmaFast microservice (port 8086)
const BASE_URL = 'http://localhost:8086/api/pharmafast';

/**
 * ============================================
 * BACKEND CONNECTION: Submit Delivery Request
 * ============================================
 * Submits a pharmacy delivery request to the backend
 * 
 * ⚡ API ENDPOINT: POST ${BASE_URL}/submit-request
 * - URL: http://localhost:8086/api/pharmafast/submit-request
 * - Method: POST
 * - Sends: Delivery request payload (medications, address, etc.)
 * - Returns: Delivery request confirmation
 * 
 * @param {Object} payload - Delivery request data
 * @returns {Promise} - Delivery request result
 */
export const submitDeliveryRequest = async (payload) => {
  // ⚡ BACKEND API CALL: POST request to submit delivery
  const res = await axios.post(`${BASE_URL}/submit-request`, payload);
  return res.data;
};

/**
 * ============================================
 * BACKEND CONNECTION: Get Nearby Stores
 * ============================================
 * Finds nearby pharmacy stores based on user location
 * 
 * ⚡ API ENDPOINT: GET ${BASE_URL}/nearby-stores
 * - URL: http://localhost:8086/api/pharmafast/nearby-stores
 * - Method: GET
 * - Query Params: latitude, longitude, radiusKm
 * - Returns: List of nearby pharmacy stores
 * 
 * @param {Object} params - Location parameters
 * @param {number} params.latitude - User's latitude
 * @param {number} params.longitude - User's longitude
 * @param {number} params.radiusKm - Search radius in kilometers (default: 5)
 * @returns {Promise} - List of nearby stores
 */
export const getNearbyStores = async ({ latitude, longitude, radiusKm = 5 }) => {
  // ⚡ BACKEND API CALL: GET request to find nearby stores
  const res = await axios.get(`${BASE_URL}/nearby-stores`, {
    params: { latitude, longitude, radiusKm }
  });
  return res.data;
};

/**
 * ============================================
 * BACKEND CONNECTION: Get Nearby Pharmacies
 * ============================================
 * Finds nearby pharmacies with map data
 * 
 * ⚡ API ENDPOINT: GET ${BASE_URL}/pharmastore/nearby
 * - URL: http://localhost:8086/api/pharmafast/pharmastore/nearby
 * - Method: GET
 * - Query Params: lat, lng, radius
 * - Returns: Stores, map URL, and user location
 * 
 * @param {Object} params - Location parameters
 * @param {number} params.lat - User's latitude
 * @param {number} params.lng - User's longitude
 * @param {number} params.radius - Search radius in meters (default: 2000)
 * @returns {Promise} - Pharmacy data with map information
 */
export const getNearbyPharmacies = async ({ lat, lng, radius = 2000 }) => {
  // ⚡ BACKEND API CALL: GET request to find nearby pharmacies
  const res = await axios.get(`${BASE_URL}/pharmastore/nearby`, {
    params: { lat, lng, radius }
  });
  // Return full response which includes stores, mapUrl, and userLocation
  return res.data;
};
