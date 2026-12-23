import axios from "axios";

// this is the JSON Server that runs with:  npm run api
const api = axios.create({
  baseURL: "http://localhost:4000",
});

export default api;
