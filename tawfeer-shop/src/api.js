// Address of the backend API.
// - On your computer (npm start): the server at http://localhost:5000
// - Deployed: the same server shows the site, so "/api" is enough
// REACT_APP_API_URL can override this if the API is hosted elsewhere.
export const API_BASE =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "/api"
    : "http://localhost:5000/api");
