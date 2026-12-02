import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { backend_url } from '../Utils/NetworkCalls';

export const LoginContext = createContext();

export const LoginContextProvider = (props) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const [user, setUser] = useState(null);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const navigateTo = useNavigate();

    // DAuth Admin login redirect
    const login = async () => {
        try {
            setLoginLoading(true);
            console.log("Initiating Admin DAuth Login via:", `${backend_url}/auth/user?redirect_for=admin`);
            const res = await axios.get(`${backend_url}/auth/user?redirect_for=admin`);
            if (res && res.data && res.data.login_url) {
                window.location.href = res.data.login_url;
                return true;
            }
            setLoginLoading(false);
            return false;
        } catch (e) {
            console.error("Error initiating Admin DAuth Login:", e);
            setLoginLoading(false);
            return false;
        }
    };

    const logout = async () => {
        console.log("Admin logged out");
        Cookies.remove('token');
        Cookies.remove('access_token');
        Cookies.remove('user_name');
        Cookies.remove('user_profile');
        Cookies.remove('role');
        Cookies.remove('user_email');
        setUser(null);
        setIsLoggedIn(false);
    };

    // Callback token exchange receiver
    const getLoginCredentials = async ({ user_token, user_name, user_profile, user_email }) => {
        try {
            setLoginLoading(true);
            const res = await axios.get(`${backend_url}/auth/token/both?token=${user_token}`);
            console.log("Admin DAuth Credentials:", res);
            if (res.status === 200) {
                const data = res.data;
                const assignedRole = data.role || 'user';
                const assignedEmail = data.email || user_email || '';

                Cookies.set("token", data.access_token || data.token);
                Cookies.set('user_name', data.user_name || user_name);
                Cookies.set('user_profile', data.profile_picture || user_profile);
                Cookies.set('role', assignedRole);
                if (assignedEmail) Cookies.set('user_email', assignedEmail);

                const isAdmin = assignedRole === 'admin';
                setUser({
                    name: data.user_name || user_name,
                    profile: data.profile_picture || user_profile,
                    email: assignedEmail,
                    role: assignedRole
                });
                setIsLoggedIn(isAdmin);
            }
        } catch (e) {
            console.error("Error exchanging admin token:", e);
        } finally {
            setLoginLoading(false);
            navigateTo('/list', { replace: true });
        }
    };

    const checkIsUserLoggedIn = async () => {
        const token = Cookies.get("token") || Cookies.get("access_token");
        const name = Cookies.get("user_name");
        const role = Cookies.get("role");
        const profile = Cookies.get("user_profile");
        const email = Cookies.get("user_email");

        if (token && name && role === 'admin') {
            setIsLoggedIn(true);
            setUser({
                name,
                profile,
                email,
                role: 'admin'
            });
        } else {
            setIsLoggedIn(false);
            setUser(token && name ? { name, profile, email, role: role || 'user' } : null);
        }
        setCheckingAuth(false);
    };

    useEffect(() => {
        checkIsUserLoggedIn();
    }, []);

    const values = {
        login,
        logout,
        getLoginCredentials,
        checkIsUserLoggedIn,
        isLoggedIn,
        setIsLoggedIn,
        loginLoading,
        checkingAuth,
        user
    };

    return (
        <LoginContext.Provider value={values}>
            {props.children}
        </LoginContext.Provider>
    );
};
