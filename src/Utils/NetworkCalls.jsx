import { LoginContext } from '../Contexts/LoginContext';
import axios from 'axios';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import { useContext } from 'react';

export const backend_url = import.meta.env.VITE_BACKEND_URL;

export const useNetWorkCalls = () => {
    const { logout } = useContext(LoginContext);

    const netWorkCalls = async ({ method, path, data = null, isForForm = false, ignoreCookie = false }) => {
        const urlToCall = `${backend_url}${path}`;
        const upperMethod = method.toUpperCase();
        const token = Cookies.get('token');

        if (token !== undefined || ignoreCookie === true) {
            try {
                if (ignoreCookie === false && token) {
                    try {
                        const decodedToken = jwtDecode(token, { verify: false });
                        const currentTime = Math.floor(Date.now() / 1000);
                        if (decodedToken && decodedToken.exp && decodedToken.exp < currentTime) {
                            console.warn("Token expired, logging out...");
                            await logout();
                            return null;
                        }
                    } catch (e) {
                        console.warn("Error decoding JWT:", e);
                    }
                }

                // Headers setup
                const headers = {
                    "Authorization": token ? `Bearer ${token}` : ""
                };

                // NOTE: Do NOT set Content-Type for FormData, Axios will automatically set multipart/form-data with boundary
                if (!isForForm) {
                    headers["Content-Type"] = "application/json";
                }

                const config = { headers };

                let response;
                if (upperMethod === "POST") {
                    response = await axios.post(urlToCall, data, config);
                } else if (upperMethod === "GET") {
                    response = await axios.get(urlToCall, config);
                } else if (upperMethod === "PUT") {
                    response = await axios.put(urlToCall, data, config);
                } else if (upperMethod === "DELETE") {
                    response = await axios.delete(urlToCall, config);
                } else {
                    throw new Error(`Unsupported HTTP method: ${upperMethod}`);
                }

                if (response.status >= 200 && response.status < 300) {
                    return response.data;
                } else {
                    console.error("Non-200 response:", response.status, response.data);
                    return null;
                }

            } catch (error) {
                const response = error.response;
                console.error("NetworkCall Error:", response ? response.data : error.message);

                if (response && response.status === 401 && response.data && typeof response.data.detail === 'object' && response.data.detail?.logout) {
                    await logout();
                }
                throw error;
            }
        } else {
            console.warn("No token available. User must log in.");
            return null;
        }
    };

    return { netWorkCalls };
};
