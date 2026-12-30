const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const API_BASE_URL = API_URL;

export const API = {
  login: `${API_URL}/auth/login`,
  register: `${API_URL}/auth/register`,
  me: `${API_URL}/auth/me`,
  users: `${API_URL}/users`,
  profile: `${API_URL}/profile`,
  faculty: `${API_URL}/faculty`,
  announcements: `${API_URL}/announcements`,
  timetables: `${API_URL}/timetables`,
  health: `${API_URL}/health`,
};

export default API;
