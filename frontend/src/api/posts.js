import api from "./axios";
export const getFeedAPI      = (page = 1, limit = 10) => api.get(`/posts?page=${page}&limit=${limit}`);
export const createPostAPI   = (formData) => api.post("/posts", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const deletePostAPI   = (id)       => api.delete(`/posts/${id}`);
export const toggleLikeAPI   = (id)       => api.post(`/posts/${id}/like`);
export const addCommentAPI   = (id, text) => api.post(`/posts/${id}/comments`, { text });
export const deleteCommentAPI= (id, cid)  => api.delete(`/posts/${id}/comments/${cid}`);
