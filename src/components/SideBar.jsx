import React from "react";
import { NavLink } from "react-router-dom";
import { MessageSquare, PlusCircle, Package, Truck, Settings } from "lucide-react";

const SideBar = () => {
  return (
    <div className="w-[18%] min-h-screen border-r-2 bg-white">
      <div className="flex flex-col gap-3 pt-6 px-4 text-[15px]">
        <NavLink
          to="/add"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl shadow-sm border border-gray-200 w-full 
             hover:bg-gray-100 transition ${
               isActive ? "bg-black text-white border-black font-semibold" : "text-gray-700"
             }`
          }
        >
          <PlusCircle className="h-5 w-5 flex-shrink-0" />
          <p className="hidden md:block">Add Products</p>
        </NavLink>

        <NavLink
          to="/list"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl shadow-sm border border-gray-200 w-full 
             hover:bg-gray-100 transition ${
               isActive ? "bg-black text-white border-black font-semibold" : "text-gray-700"
             }`
          }
        >
          <Package className="h-5 w-5 flex-shrink-0" />
          <p className="hidden md:block">List of Products</p>
        </NavLink>

        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl shadow-sm border border-gray-200 w-full 
             hover:bg-gray-100 transition ${
               isActive ? "bg-black text-white border-black font-semibold" : "text-gray-700"
             }`
          }
        >
          <Truck className="h-5 w-5 flex-shrink-0" />
          <p className="hidden md:block">Product Orders</p>
        </NavLink>

        <NavLink
          to="/enquiries"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl shadow-sm border border-gray-200 w-full 
             hover:bg-gray-100 transition ${
               isActive ? "bg-black text-white border-black font-semibold" : "text-gray-700"
             }`
          }
        >
          <MessageSquare className="h-5 w-5 flex-shrink-0" />
          <p className="hidden md:block">Enquiries</p>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl shadow-sm border border-gray-200 w-full 
             hover:bg-gray-100 transition ${
               isActive ? "bg-black text-white border-black font-semibold" : "text-gray-700"
             }`
          }
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          <p className="hidden md:block">Store Settings</p>
        </NavLink>
      </div>
    </div>
  );
};

export default SideBar;
