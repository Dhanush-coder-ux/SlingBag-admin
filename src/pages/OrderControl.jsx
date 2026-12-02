import React, { useEffect, useState, useRef, useMemo } from "react";
import Title from "../components/Tittle";
import { useNetWorkCalls } from "../Utils/NetworkCalls";
import { 
  ChevronDown, 
  Check, 
  Trash2, 
  Package, 
  Clock, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Loader2, 
  Calendar, 
  Filter, 
  RotateCcw, 
  Palette 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Custom Luxury Status Dropdown Component
const CustomStatusDropdown = ({ value, onChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statusOptions = [
    { value: "waiting", label: "Waiting", color: "bg-amber-50 text-amber-800 border-amber-200/80" },
    { value: "order placed", label: "Order Placed", color: "bg-blue-50 text-blue-800 border-blue-200/80" },
    { value: "shipped", label: "Shipped", color: "bg-purple-50 text-purple-800 border-purple-200/80" },
    { value: "out for delivery", label: "Out for Delivery", color: "bg-indigo-50 text-indigo-800 border-indigo-200/80" },
    { value: "delivered", label: "Delivered", color: "bg-emerald-50 text-emerald-800 border-emerald-200/80" },
    { value: "canceled", label: "Canceled", color: "bg-rose-50 text-rose-800 border-rose-200/80" },
  ];

  const currentOption = statusOptions.find(
    (opt) => opt.value.toLowerCase() === (value || "").toLowerCase()
  ) || statusOptions[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200 shadow-sm select-none ${currentOption.color} hover:opacity-95 active:scale-95`}
      >
        <span className="capitalize tracking-tight">{currentOption.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 bottom-full mb-2 sm:bottom-auto sm:top-full sm:mt-2 min-w-[170px] bg-white rounded-2xl shadow-2xl border border-gray-100 p-1.5 z-50 overflow-hidden"
          >
            {statusOptions.map((opt) => {
              const isSelected = opt.value.toLowerCase() === (value || "").toLowerCase();
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-black text-white shadow-sm"
                      : "text-gray-700 hover:bg-gray-100 hover:text-black"
                  }`}
                >
                  <span className="capitalize">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 ml-2 flex-shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OrderControl = () => {
  const { netWorkCalls } = useNetWorkCalls();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const rupees = "₹";

  // Helper for local date string YYYY-MM-DD
  const formatLocalDate = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getTodayString = () => formatLocalDate(new Date());

  // Filtering states - Default is always today!
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [fromDate, setFromDate] = useState(getTodayString());
  const [toDate, setToDate] = useState(getTodayString());
  const [isDateFilterActive, setIsDateFilterActive] = useState(true);

  const fetchAllOrders = async () => {
    setLoading(true);
    try {
      const res = await netWorkCalls({
        method: "get",
        path: "/orders?all=true",
        ignoreCookie: false,
      });
      if (res && Array.isArray(res)) {
        setOrders(res);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await netWorkCalls({
        method: "put",
        path: "/order/status",
        data: {
          order_id: Number(orderId),
          order_status: newStatus.toLowerCase(),
        },
      });

      if (res) {
        setOrders((prev) =>
          prev.map((ord) =>
            ord.id === orderId ? { ...ord, status: newStatus } : ord
          )
        );
      }
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderId}?`)) return;

    setUpdatingId(orderId);
    try {
      const res = await netWorkCalls({
        method: "delete",
        path: `/order?order_id=${orderId}`,
      });
      if (res) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      }
    } catch (err) {
      console.error("Error deleting order:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Quick Date Selectors
  const setQuickDate = (type) => {
    const today = new Date();
    if (type === "today") {
      const str = today.toISOString().split("T")[0];
      setFromDate(str);
      setToDate(str);
      setIsDateFilterActive(true);
    } else if (type === "yesterday") {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      const str = y.toISOString().split("T")[0];
      setFromDate(str);
      setToDate(str);
      setIsDateFilterActive(true);
    } else if (type === "last7") {
      const d7 = new Date(today);
      d7.setDate(d7.getDate() - 7);
      setFromDate(d7.toISOString().split("T")[0]);
      setToDate(today.toISOString().split("T")[0]);
      setIsDateFilterActive(true);
    } else if (type === "all") {
      setIsDateFilterActive(false);
      setFromDate("");
      setToDate("");
    }
  };

  // Filtering Logic
  // 1. Orders filtered by active Date Range first
  const dateFilteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (isDateFilterActive && (fromDate || toDate)) {
        if (!order.datetime) return false;
        const orderDateStr = formatLocalDate(new Date(order.datetime));

        if (fromDate && orderDateStr < fromDate) return false;
        if (toDate && orderDateStr > toDate) return false;
      }
      return true;
    });
  }, [orders, fromDate, toDate, isDateFilterActive]);

  // 2. Tab Status Counts calculated strictly for the filtered date range!
  const statusTabs = [
    { id: "all", label: "All Orders" },
    { id: "waiting", label: "Waiting" },
    { id: "order placed", label: "Order Placed" },
    { id: "shipped", label: "Shipped" },
    { id: "out for delivery", label: "Out for Delivery" },
    { id: "delivered", label: "Delivered" },
    { id: "canceled", label: "Canceled" },
  ];

  const getStatusCount = (statusId) => {
    if (statusId === "all") {
      return dateFilteredOrders.length;
    }
    return dateFilteredOrders.filter((o) => o.status?.toLowerCase() === statusId.toLowerCase()).length;
  };

  // 3. Final filtered orders (by Date Range AND Selected Status Tab)
  const filteredOrders = useMemo(() => {
    if (selectedStatus === "all") {
      return dateFilteredOrders;
    }
    return dateFilteredOrders.filter(
      (order) => order.status?.toLowerCase() === selectedStatus.toLowerCase()
    );
  }, [dateFilteredOrders, selectedStatus]);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <Title text1="CUSTOMER" text2="ORDERS" />
          <p className="text-xs text-gray-500 mt-1">
            Real-time orders management, date range filters, and dispatch status tracking.
          </p>
        </div>

        <button
          onClick={fetchAllOrders}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-full text-xs font-bold text-gray-700 shadow-sm transition active:scale-95"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Date-Wise Filtering Bar */}
      <div className="bg-white rounded-3xl border border-gray-200/80 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-gray-700">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <span>Filter by Date Range</span>
            {isDateFilterActive && (
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-100">
                Active
              </span>
            )}
          </div>

          {/* Quick presets */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setQuickDate("today")}
              className={`px-3 py-1 text-xs rounded-full font-bold transition ${
                isDateFilterActive && fromDate === getTodayString() && toDate === getTodayString()
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setQuickDate("yesterday")}
              className="px-3 py-1 text-xs rounded-full font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              Yesterday
            </button>
            <button
              type="button"
              onClick={() => setQuickDate("last7")}
              className="px-3 py-1 text-xs rounded-full font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setQuickDate("all")}
              className={`px-3 py-1 text-xs rounded-full font-bold transition ${
                !isDateFilterActive
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All Time
            </button>
          </div>
        </div>

        {/* Date Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setIsDateFilterActive(true);
              }}
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 outline-none focus:border-black transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setIsDateFilterActive(true);
              }}
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 outline-none focus:border-black transition"
            />
          </div>

          <div className="sm:col-span-2 flex items-end gap-2">
            <button
              type="button"
              onClick={() => {
                setFromDate(getTodayString());
                setToDate(getTodayString());
                setIsDateFilterActive(true);
              }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition"
            >
              Reset to Today
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDateFilterActive(false);
                setFromDate("");
                setToDate("");
              }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition"
            >
              Clear Filter
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {statusTabs.map((tab) => {
          const isActive = selectedStatus === tab.id;
          const count = getStatusCount(tab.id);
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all duration-200 shadow-sm select-none ${
                isActive
                  ? "bg-black text-white shadow-md scale-[1.02]"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/80"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? "bg-white/20 text-white" : "bg-gray-100 text-gray-700"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List Container */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100">
          <Loader2 className="w-8 h-8 animate-spin text-black mb-3" />
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loading Orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-200/80 p-8 shadow-sm">
          <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-gray-400">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-gray-900 mb-1">No Orders Found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {isDateFilterActive
              ? "No orders match the selected date range or status tab. Try adjusting the date filter or click 'All Time'."
              : "No orders have been placed in this status category yet."}
          </p>
          {isDateFilterActive && (
            <button
              type="button"
              onClick={() => setQuickDate("all")}
              className="mt-4 px-4 py-2 bg-black text-white text-xs font-bold rounded-full hover:bg-gray-800 transition"
            >
              View All Time Orders
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const totalOrderPrice = (order.products || []).reduce(
              (acc, p) => acc + (p.total_price || (p.price * p.quantity) || 0),
              0
            );

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 space-y-4"
              >
                {/* Header: Order ID, Date, Payment & Status Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-base font-black text-gray-950 tracking-tight">
                      Order #{order.id}
                    </span>
                    <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      {order.datetime ? new Date(order.datetime).toLocaleString() : "Date N/A"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {order.payment_method || "COD"}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-gray-100 text-gray-800">
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Products in this order */}
                <div className="divide-y divide-gray-100">
                  {(order.products || []).map((product, pIdx) => (
                    <div key={pIdx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {product.image_urls && product.image_urls.length > 0 ? (
                          <img
                            src={product.image_urls[0]}
                            alt={product.title}
                            className="w-12 h-12 object-contain rounded-xl bg-gray-50 border p-1 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center shrink-0 text-gray-400">
                            <Package className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-gray-900 leading-tight">
                            {product.title} <span className="text-gray-400 font-bold">× {product.quantity}</span>
                          </h4>
                          <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">{product.description}</p>
                          
                          {/* 🎨 CUSTOM DESIGN INSTRUCTION DISPLAY */}
                          {product.custom_instruction && (
                            <div className="mt-2 inline-flex items-start gap-1.5 p-2 rounded-xl bg-purple-50 border border-purple-100 text-purple-900 text-[11px]">
                              <Palette className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-extrabold block">Custom Design Request:</span>
                                <span className="font-medium italic text-purple-800">{product.custom_instruction}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-xs sm:text-sm font-black text-gray-900 self-end sm:self-center">
                        {rupees}{Number(product.total_price || (product.price * product.quantity)).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Customer Address & Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50/70 p-4 rounded-2xl border border-gray-100 text-xs">
                  <div>
                    <span className="font-bold text-gray-500 uppercase text-[10px] block mb-1">Customer Info</span>
                    <p className="font-extrabold text-gray-900">{order.name || "Customer"}</p>
                    <p className="text-gray-600">{order.email}</p>
                    {order.mobile_number && (
                      <p className="text-gray-600 mt-0.5 font-medium">📞 {order.mobile_number}</p>
                    )}
                  </div>

                  <div>
                    <span className="font-bold text-gray-500 uppercase text-[10px] block mb-1">Shipping Address</span>
                    <p className="text-gray-700 leading-relaxed font-medium">
                      {order.address || "No address specified"}
                    </p>
                  </div>
                </div>

                {/* Bottom Bar: Total & Status Changer / Delete */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Total:</span>
                    <span className="text-xl font-black text-gray-950 tracking-tight">
                      {rupees}{Number(totalOrderPrice).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <CustomStatusDropdown
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(newStatus) => handleStatusChange(order.id, newStatus)}
                    />

                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => handleDelete(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition active:scale-95 disabled:opacity-50"
                      title="Delete Order"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default OrderControl;
