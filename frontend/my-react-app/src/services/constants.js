import axios from "axios";
export const BACKEND_URL = "http://localhost:8080";

export const BASE_URL = "http://localhost:8000/";

export const myaxios = axios.create({
    baseURL: BASE_URL,
});