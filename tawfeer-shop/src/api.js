// Address of the backend API.
// - On your computer (npm start): the server at http://localhost:5000
// - Deployed on Vercel: set REACT_APP_API_URL to the backend's address,
//   e.g. https://tawfeer-server.onrender.com ("/api" is added for you)
// - Without REACT_APP_API_URL in production, the same server that shows
//   the site is used ("/api").
function getApiBase() {
  const url = (process.env.REACT_APP_API_URL || "").trim().replace(/\/+$/, "");

  if (url) {
    return url.endsWith("/api") ? url : `${url}/api`;
  }

  return process.env.NODE_ENV === "production"
    ? "/api"
    : "http://localhost:5000/api";
}

export const API_BASE = getApiBase();
