import api from "./axios";
export const signupAPI = (data)  => api.post("/auth/signup", data);
export const loginAPI  = (data)  => api.post("/auth/login", data);
export const getMeAPI  = ()      => api.get("/auth/me");
