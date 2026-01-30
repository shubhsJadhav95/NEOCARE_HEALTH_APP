/**
 * ============================================
 * IMAGE ANALYSIS SERVICE - AI Backend Connection
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This file contains functions that connect to the AI backend service
 * for image analysis, prescription scanning, and health metric extraction.
 * 
 * BACKEND CONNECTION POINTS:
 * ⚡ AI SERVICE BACKEND: http://localhost:8085/api
 * - All functions in this file connect to the AI/ML backend server
 * - Uses OpenAI Vision API for image analysis
 * - Handles medical image processing, prescription scanning, etc.
 * 
 * HOW IT WORKS:
 * 1. Component calls a function (e.g., analyzeImage)
 * 2. Function creates FormData with image file
 * 3. POST request sent to AI backend server
 * 4. Backend processes image using AI/ML models
 * 5. Returns analysis results to frontend
 * 
 * USAGE:
 * import { analyzeImage } from './services/imageAnalysisService';
 * const result = await analyzeImage(imageFile);
 */

import axios from 'axios';

// ⚡ BACKEND URL: AI service server (port 8085)
const API_BASE_URL = 'http://localhost:8085/api/openai';

/**
 * ============================================
 * BACKEND CONNECTION: Analyze Single Image
 * ============================================
 * Analyzes a single uploaded image using OpenAI Vision API
 * 
 * ⚡ API ENDPOINT: POST ${API_BASE_URL}/analyze-image
 * - URL: http://localhost:8085/api/openai/analyze-image
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Sends: image file + optional prompt
 * - Returns: AI analysis of the image
 * 
 * @param {File} imageFile - The image file to analyze
 * @param {string} prompt - Optional custom prompt for analysis
 * @returns {Promise} - Analysis result
 */
export const analyzeImage = async (imageFile, prompt = '') => {
  const formData = new FormData();
  formData.append('image', imageFile);
  
  if (prompt) {
    formData.append('prompt', prompt);
  }

  try {
    // ⚡ BACKEND API CALL: POST request to analyze image
    const response = await axios.post(`${API_BASE_URL}/analyze-image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to analyze image');
  }
};

/**
 * ============================================
 * BACKEND CONNECTION: Translate Text
 * ============================================
 * Translates text to different languages using AI backend
 * 
 * ⚡ API ENDPOINT: POST ${API_BASE_URL}/translate
 * - URL: http://localhost:8085/api/openai/translate
 * - Method: POST
 * - Sends: { text, targetLang }
 * - Returns: Translated text
 * 
 * @param {string} text - Source text
 * @param {string} targetLang - 'en' | 'hi' | 'mr'
 * @returns {Promise<string>} - Translated text
 */
export const translateText = async (text, targetLang) => {
  try {
    // ⚡ BACKEND API CALL: POST request to translate text
    const response = await axios.post(`${API_BASE_URL}/translate`, { text, targetLang });
    return response.data?.translatedText || text;
  } catch (error) {
    // Graceful fallback to original text on error
    return text;
  }
};

/**
 * ============================================
 * BACKEND CONNECTION: Analyze Prescription
 * ============================================
 * Scans prescription image and extracts medication information
 * 
 * ⚡ API ENDPOINT: POST http://localhost:8085/api/pharma/analyze-prescription
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Sends: prescription image file
 * - Returns: Extracted medications and dosage information
 * 
 * @param {File} imageFile - The prescription image file
 * @returns {Promise} - Analysis result with medications
 */
export const analyzePrescription = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  try {
    // ⚡ BACKEND API CALL: POST request to analyze prescription
    const response = await axios.post('http://localhost:8085/api/pharma/analyze-prescription', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to analyze prescription');
  }
};

/**
 * ============================================
 * BACKEND CONNECTION: Extract Health Metrics
 * ============================================
 * Extracts health metrics (BP, temperature, etc.) from medical images
 * 
 * ⚡ API ENDPOINT: POST ${API_BASE_URL}/extract-metrics
 * - URL: http://localhost:8085/api/openai/extract-metrics
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Sends: image file with health metrics
 * - Returns: Extracted health metrics
 * 
 * @param {File} imageFile - The image file containing health metrics
 * @returns {Promise} - Extracted metrics
 */
export const extractHealthMetrics = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  try {
    // ⚡ BACKEND API CALL: POST request to extract metrics
    const response = await axios.post(`${API_BASE_URL}/extract-metrics`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to extract metrics');
  }
};

/**
 * ============================================
 * BACKEND CONNECTION: Analyze Multiple Images
 * ============================================
 * Analyzes multiple images together for comprehensive analysis
 * 
 * ⚡ API ENDPOINT: POST ${API_BASE_URL}/analyze-multiple-images
 * - URL: http://localhost:8085/api/openai/analyze-multiple-images
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Sends: array of image files + optional prompt
 * - Returns: Combined analysis result
 * 
 * @param {File[]} imageFiles - Array of image files to analyze
 * @param {string} prompt - Optional custom prompt for analysis
 * @returns {Promise} - Analysis result
 */
export const analyzeMultipleImages = async (imageFiles, prompt = '') => {
  const formData = new FormData();
  
  imageFiles.forEach(file => {
    formData.append('images', file);
  });
  
  if (prompt) {
    formData.append('prompt', prompt);
  }

  try {
    // ⚡ BACKEND API CALL: POST request to analyze multiple images
    const response = await axios.post(`${API_BASE_URL}/analyze-multiple-images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to analyze images');
  }
};

/**
 * ============================================
 * BACKEND CONNECTION: Check Service Health
 * ============================================
 * Checks if the AI service is running and available
 * 
 * ⚡ API ENDPOINT: GET ${API_BASE_URL}/health
 * - URL: http://localhost:8085/api/openai/health
 * - Method: GET
 * - Returns: Service health status
 * 
 * @returns {Promise} - Service health status
 */
export const checkServiceHealth = async () => {
  try {
    // ⚡ BACKEND API CALL: GET request to check service health
    const response = await axios.get(`${API_BASE_URL}/health`);
    return response.data;
  } catch (error) {
    throw new Error('Service unavailable');
  }
};

/**
 * ============================================
 * BACKEND CONNECTION: Test Image Upload
 * ============================================
 * Tests image upload functionality (for debugging)
 * 
 * ⚡ API ENDPOINT: POST ${API_BASE_URL}/test-upload
 * - URL: http://localhost:8085/api/openai/test-upload
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Sends: test image file
 * - Returns: Upload test result
 * 
 * @param {File} imageFile - The image file to test
 * @returns {Promise} - Upload test result
 */
export const testImageUpload = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  try {
    // ⚡ BACKEND API CALL: POST request to test upload
    const response = await axios.post(`${API_BASE_URL}/test-upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Upload test failed');
  }
};
