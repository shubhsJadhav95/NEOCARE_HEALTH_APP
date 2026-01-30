/**
 * ============================================
 * CUSTOM HOOK: useFetchData
 * ============================================
 * 
 * WHAT IT DOES:
 * This is a custom React hook that fetches data from the backend API.
 * It's used throughout the app to make GET requests to the server.
 * 
 * HOW IT WORKS:
 * 1. Takes a URL as input (the API endpoint)
 * 2. Automatically fetches data when the component mounts
 * 3. Returns: data, loading state, and error state
 * 4. Includes authentication token in the request headers
 * 
 * BACKEND CONNECTION:
 * - Makes HTTP GET requests to the backend server
 * - Uses the token from localStorage for authentication
 * - Handles errors gracefully
 * 
 * USAGE EXAMPLE:
 * const { data, loading, error } = useFetchData(`${BASE_URL}/doctors`);
 */

import { useEffect, useState } from "react";
import { token } from "../config.js";

const useFetchData = (url) => {
  // State to store the fetched data
  const [data, setData] = useState([]);
  
  // State to track if data is currently being fetched
  const [loading, setLoading] = useState(false);
  
  // State to store any errors that occur during fetching
  const [error, setError] = useState(null);

  // useEffect runs when the component mounts or when the URL changes
  useEffect(() => {
    // Function to fetch data from the backend
    const fetchData = async () => {
      setLoading(true); // Start loading
      setError(null);   // Clear any previous errors

      try {
        // BACKEND CONNECTION POINT: Making GET request to backend API
        const res = await fetch(url, {
          method: "GET",
          headers: {
            // Include authentication token if available
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        // Check if the response is OK (status 200-299)
        if (!res.ok) {
          throw new Error(`Failed to fetch: ${res.status}`);
        }

        // Parse the JSON response from backend
        const result = await res.json();
        
        // Update state with the fetched data
        setData(result.data || result);
      } catch (err) {
        // Handle any errors that occur
        setError(err.message);
        console.error("Error fetching data:", err);
      } finally {
        // Always stop loading, whether success or error
        setLoading(false);
      }
    };

    // Only fetch if URL is provided
    if (url) {
      fetchData();
    }
  }, [url]); // Re-run if URL changes

  // Return the data, loading state, and error state
  return { data, loading, error };
};

// Export as default (can be imported with any name)
export default useFetchData;
