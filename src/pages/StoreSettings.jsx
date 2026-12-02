import React, { useState, useEffect } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { motion } from "framer-motion";
import { useNetWorkCalls } from "../Utils/NetworkCalls";
import { 
  Truck, 
  RotateCcw, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ShieldCheck, 
  Coins 
} from "lucide-react";

const StoreSettings = () => {
  const { netWorkCalls } = useNetWorkCalls();

  const [form, setForm] = useState({
    delivery_charge: 0,
    free_delivery_above: 999,
    return_policy: "",
    refund_policy: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await netWorkCalls({
        method: "get",
        path: "/settings",
        ignoreCookie: true
      });
      if (res) {
        setForm({
          delivery_charge: res.delivery_charge ?? 0,
          free_delivery_above: res.free_delivery_above ?? 999,
          return_policy: res.return_policy || "",
          refund_policy: res.refund_policy || ""
        });
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "delivery_charge" || name === "free_delivery_above" ? Number(value) : value
    }));
    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const res = await netWorkCalls({
        method: "put",
        path: "/settings",
        data: form
      });
      if (res) {
        setSuccessMessage("Store settings & policies updated successfully! Customer store is now updated.");
      } else {
        setErrorMessage("Failed to update settings. Please check your credentials.");
      }
    } catch (err) {
      console.error("Error saving settings:", err);
      setErrorMessage("Error updating settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-black" />
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Loading Store Settings...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto py-6 px-4"
    >
      <Card className="bg-white border border-gray-200/80 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] overflow-hidden">
        <CardContent className="p-6 sm:p-8 space-y-6">
          
          <div className="border-b border-gray-100 pb-4">
            <h1 className="text-2xl font-black text-gray-950 tracking-tight">
              Store & Customer Policies Settings
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Configure delivery rates, free shipping thresholds, and refund policies that display across the customer store.
            </p>
          </div>

          {errorMessage && (
            <div className="flex items-center gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 animate-fadeIn">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-700 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Delivery Charge Section */}
            <div className="bg-gray-50/70 p-5 rounded-2xl border border-gray-200/80 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900">
                <Truck className="w-4 h-4 text-indigo-600" />
                <span>Delivery & Shipping Charges</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                    Standard Delivery Fee (₹)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    name="delivery_charge"
                    value={form.delivery_charge}
                    onChange={handleChange}
                    placeholder="0"
                    className="bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                    required
                  />
                  <span className="text-[11px] text-gray-500 mt-1 block">Set 0 for free standard delivery across all orders.</span>
                </div>

                <div>
                  <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                    Free Delivery Threshold (₹)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    name="free_delivery_above"
                    value={form.free_delivery_above}
                    onChange={handleChange}
                    placeholder="999"
                    className="bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                    required
                  />
                  <span className="text-[11px] text-gray-500 mt-1 block">Orders equal or above this amount get Free Delivery.</span>
                </div>
              </div>
            </div>

            {/* Return Policy Section */}
            <div className="bg-gray-50/70 p-5 rounded-2xl border border-gray-200/80 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900">
                <RotateCcw className="w-4 h-4 text-emerald-600" />
                <span>Return & Exchange Policy</span>
              </div>

              <div>
                <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                  Return Policy Terms
                </Label>
                <Textarea
                  name="return_policy"
                  value={form.return_policy}
                  onChange={handleChange}
                  rows={3}
                  placeholder="e.g. 7 Days Hassle-Free Returns. Item must be in original unworn condition with tags."
                  className="bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                  required
                />
                <span className="text-[11px] text-gray-500 mt-1 block">
                  Displayed on Product Details, Cart, and Checkout pages.
                </span>
              </div>
            </div>

            {/* Refund Policy Section */}
            <div className="bg-gray-50/70 p-5 rounded-2xl border border-gray-200/80 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-gray-900">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Refund Policy</span>
              </div>

              <div>
                <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                  Refund Processing Information
                </Label>
                <Textarea
                  name="refund_policy"
                  value={form.refund_policy}
                  onChange={handleChange}
                  rows={3}
                  placeholder="e.g. Refunds are initiated within 24 hours of inspection and credited to source in 3-5 business days."
                  className="bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                  required
                />
                <span className="text-[11px] text-gray-500 mt-1 block">
                  Outlines customer refund guarantees and timeline.
                </span>
              </div>
            </div>

            {/* Save Button */}
            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-black hover:bg-gray-800 text-white font-extrabold rounded-2xl py-3.5 text-xs sm:text-sm uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Saving Policy Settings...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Store Settings</span>
                </>
              )}
            </Button>
          </form>

        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StoreSettings;
