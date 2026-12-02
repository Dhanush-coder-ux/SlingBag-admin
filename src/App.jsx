import React, { useContext } from 'react';
import './App.css';
import { Route, Routes, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import SideBar from './components/SideBar';
import AddProduct from './pages/AddProduct';
import ListProduct from './pages/ListProduct';
import EditProduct from './pages/EditProduct';
import OrderControl from './pages/OrderControl';
import Enquiries from './pages/Enquiries';
import StoreSettings from './pages/StoreSettings';
import BottomAppBar from './sections/BottomAppBar';
import { isMobile, isDesktop } from 'react-device-detect';
import { LoginContext } from './Contexts/LoginContext';
import { ShieldAlert, Lock, Loader2, ArrowRight, LogOut, ExternalLink } from 'lucide-react';

function App() {
  const { isLoggedIn, loginLoading, login, logout, checkingAuth, user } = useContext(LoginContext);

  if (checkingAuth) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-black" />
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Verifying Admin Permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='bg-gray-50 min-h-screen flex flex-col'>
      <NavBar />
      
      {isLoggedIn && user?.role === 'admin' ? (
        // ✅ ADMIN LOGGED IN: Render full admin workspace
        <div className='w-full flex flex-1'>
          {isDesktop && <SideBar />}
          <div className='w-[72%] mx-auto max-sm:w-full my-8 px-4 text-gray-700 text-base'>
            <Routes>
              <Route path='/' element={<Navigate to="/list" replace />} />
              <Route path='/add' element={<AddProduct />} />
              <Route path='/edit/:id' element={<EditProduct />} />
              <Route path='/list' element={<ListProduct />} />
              <Route path='/orders' element={<OrderControl />} />
              <Route path='/enquiries' element={<Enquiries />} />
              <Route path='/settings' element={<StoreSettings />} />
              <Route path='*' element={<Navigate to="/list" replace />} />
            </Routes>
          </div>
          {isMobile && <BottomAppBar />}
        </div>
      ) : (
        // 🔒 RESTRICTED ACCESS SCREEN: Non-admin or Not logged in
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 my-10">
          <div className="max-w-md w-full bg-white rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8 text-center">
            
            <div className="w-16 h-16 rounded-3xl bg-black text-white flex items-center justify-center mx-auto mb-5 shadow-md">
              {user ? (
                <ShieldAlert className="w-8 h-8 text-amber-400" />
              ) : (
                <Lock className="w-8 h-8 text-white" />
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight mb-2">
              {user ? 'Admin Access Denied' : 'Admin Portal'}
            </h1>

            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mb-6">
              {user ? (
                <>
                  Logged in as <strong className="text-gray-900">{user.email || user.name}</strong>. 
                  Your account is not registered as an administrator.
                </>
              ) : (
                'This management panel is strictly restricted to verified Sling Bag administrators only. Please sign in with your admin account.'
              )}
            </p>

            <div className="space-y-3">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 bg-black hover:bg-gray-800 text-white font-extrabold py-3.5 px-6 rounded-2xl text-xs sm:text-sm uppercase tracking-wider shadow-md transition active:scale-95"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Switch / Logout Account</span>
                  </button>

                  <a
                    href="http://localhost:5173"
                    className="w-full inline-flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-2xl text-xs uppercase tracking-wider transition"
                  >
                    <span>Go to Customer Store</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              ) : (
                <button
                  type="button"
                  onClick={login}
                  disabled={loginLoading}
                  className="w-full flex items-center justify-center gap-2.5 bg-black hover:bg-gray-800 text-white font-extrabold py-3.5 px-6 rounded-2xl text-xs sm:text-sm uppercase tracking-wider shadow-md hover:shadow-lg transition active:scale-95 disabled:opacity-75"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Connecting to DAuth...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In as Admin</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default App;
