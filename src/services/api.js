import { client } from "../redux/axiosClient.js";

// Every service uses these methods. Options: { params, signal, silent }.
export const getAPI = (url, options) => client.get(url, options);
export const postAPI = (url, data, options) => client.post(url, data, options);
export const putAPI = (url, data, options) => client.put(url, data, options);
export const patchAPI = (url, data, options) => client.patch(url, data, options);
export const deleteAPI = (url, options) => client.delete(url, options);
