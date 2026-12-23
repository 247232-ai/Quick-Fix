import axios from "axios";

// quickfix-api (or JSON Server with: npm run api) on port 4000.
// Set NEXT_PUBLIC_API_URL to use another address, for example after deploying.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
});

export default api;
