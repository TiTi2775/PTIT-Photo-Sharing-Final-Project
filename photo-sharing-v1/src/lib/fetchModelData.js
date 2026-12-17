import { apiRequest } from "./api";

/** Fetch one API model from the backend. Kept as the shared data-access layer from Lab 1/2. */
function fetchModel(url) {
  return apiRequest(url, { method: "GET" });
}

export default fetchModel;
