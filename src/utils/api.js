import { environment } from "../environment";

// Helper function to get auth token
const getToken = () => {
  return localStorage.getItem("token");
};

// Helper function to make authenticated API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${environment.apiUrl}${endpoint}`;
  const defaultOptions = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    throw new Error(
      `API call failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
};

// API functions for the new endpoints
export const api = {
  // EMR Types
  getEMRTypes: () => apiCall("/emr-types/"),
  getEMRType: (uuid) => apiCall(`/emr-types/${uuid}/`),

  // Documentation Methods
  getDocumentationMethods: () => apiCall("/documentation-methods/"),
  getDocumentationMethod: (uuid) => apiCall(`/documentation-methods/${uuid}/`),

  // Coping Skills
  getCopingSkills: () => apiCall("/coping-skills/"),
  getCopingSkill: (uuid) => apiCall(`/coping-skills/${uuid}/`),

  // Clinical Specialties
  getClinicalSpecialties: () => apiCall("/clinical-specialties/"),
  getClinicalSpecialty: (uuid) => apiCall(`/clinical-specialties/${uuid}/`),

  // Users
  getUsers: () => apiCall("/users"),
  getUser: (id) => apiCall(`/users/${id}`),
  updateUser: (id, userData) =>
    apiCall(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    }),

  // Current user (me)
  getMe: () => apiCall("/me"),
  updateMe: (userData) =>
    apiCall("/me", {
      method: "PUT",
      body: JSON.stringify(userData),
    }),
};

// Type Writing options (these are predefined strings, not from API)
export const typeWritingOptions = [
"Soft", 
"Gentle", 
"Empathetic",
"Supportive",
"Encouraging", 
"Calm", 
"Reassuring",
"Hopeful", 
"Reflective",
"Compassionate",
"Uplifting", 
"Understanding",
"Patient",
"Non-judgmental",
"Inspiring", 
"Affirming",
"Grounding", 
"Validating",
"Mindful", 
"Soothing"
];

export default api;
