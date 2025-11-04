import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL + "/api",
});

// Attach token automatically
API.interceptors.request.use((req) => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.token) {
      req.headers.Authorization = `Bearer ${user.token}`;
    }
  } catch (e) {
    console.error("Invalid user data in localStorage");
  }
  return req;
});


export default API;
