import React, { useState, useEffect } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import { Label } from "../components/ui/label";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useNetWorkCalls } from "../Utils/NetworkCalls";
import { 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Loader2, 
  ArrowLeft, 
  Plus, 
  Tag, 
  Sparkles, 
  Palette 
} from "lucide-react";

const AddProduct = () => {
  const { netWorkCalls } = useNetWorkCalls();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    offer_price: "",
    label: "",
    category: "",
    images: [],
    latest: false,
    is_customizable: false,
  });

  const [categories, setCategories] = useState(["women", "men", "kids"]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await netWorkCalls({
        method: "get",
        path: "/categories",
        ignoreCookie: true,
      });
      if (res && res.categories) {
        setCategories(res.categories);
      }
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setAddingCategory(true);
    try {
      const res = await netWorkCalls({
        method: "post",
        path: "/category",
        data: { name: newCategoryName.trim() },
      });
      if (res) {
        const addedCat = res.category || newCategoryName.trim().toLowerCase();
        if (!categories.includes(addedCat)) {
          setCategories([...categories, addedCat]);
        }
        setForm((prev) => ({ ...prev, category: addedCat }));
        setNewCategoryName("");
        setShowAddCategory(false);
      }
    } catch (err) {
      console.error("Failed to add category:", err);
    } finally {
      setAddingCategory(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMessage("");
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, ...files],
    }));
    setErrorMessage("");
  };

  const handleRemoveImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!form.title.trim()) {
      setErrorMessage("Please enter a product title.");
      return;
    }
    if (!form.description.trim()) {
      setErrorMessage("Please enter a product description.");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setErrorMessage("Please enter a valid regular price.");
      return;
    }
    if (form.offer_price && Number(form.offer_price) >= Number(form.price)) {
      setErrorMessage("Offer price must be lower than the regular price.");
      return;
    }
    if (!form.category) {
      setErrorMessage("Please select or create a product category.");
      return;
    }
    if (form.images.length === 0) {
      setErrorMessage("Please upload at least 1 product image.");
      return;
    }

    const formData = new FormData();
    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("price", String(form.price));
    formData.append("category", form.category.toLowerCase().trim());
    formData.append("is_latest", String(form.latest));
    formData.append("is_customizable", String(form.is_customizable));
    if (form.offer_price) {
      formData.append("offer_price", String(form.offer_price));
    }
    if (form.label && form.label.trim()) {
      formData.append("label", form.label.trim());
    }

    form.images.forEach((image) => {
      formData.append("images", image);
    });

    setIsLoading(true);

    try {
      const res = await netWorkCalls({
        method: "post",
        path: "/product",
        data: formData,
        isForForm: true,
      });

      if (res) {
        setSuccessMessage("Product created successfully! Redirecting...");
        setTimeout(() => {
          navigate("/list");
        }, 1200);
      } else {
        setErrorMessage("Could not create product. Please check your admin privileges.");
      }
    } catch (err) {
      console.error("Error adding product:", err);
      setErrorMessage("Failed to add product. Please check server connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="flex items-center justify-center my-6 px-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="w-full max-w-2xl bg-white border border-gray-200/80 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] overflow-hidden">
        <CardContent className="p-6 sm:p-8 space-y-6">
          
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-2xl font-black text-gray-950 tracking-tight">
                Add New Product
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Fill in product details, pricing, labels, and customizable options.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/list')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-black py-2 px-3 rounded-full hover:bg-gray-100 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to List</span>
            </button>
          </div>

          {errorMessage && (
            <div className="flex items-center gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <div>
              <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                Product Title <span className="text-rose-500">*</span>
              </Label>
              <Input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Classic Urban Crossbody Sling"
                className="bg-gray-50/70 hover:bg-white focus:bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                required
              />
            </div>

            {/* Description */}
            <div>
              <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                Description <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter detailed description, dimensions, and material..."
                className="bg-gray-50/70 hover:bg-white focus:bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                rows={3}
                required
              />
            </div>

            {/* Price & Offer Price Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                  Regular Price (₹) <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="2499"
                  className="bg-gray-50/70 hover:bg-white focus:bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500">
                    Offer Price (₹)
                  </Label>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                    Discounted
                  </span>
                </div>
                <Input
                  type="number"
                  name="offer_price"
                  value={form.offer_price}
                  onChange={handleChange}
                  placeholder="e.g. 1999"
                  className="bg-gray-50/70 hover:bg-white focus:bg-white text-gray-900 text-sm font-semibold border-gray-200 rounded-xl px-4 py-3 w-full shadow-inner focus:ring-2 focus:ring-black outline-none transition"
                />
              </div>
            </div>

            {/* Category & Badge Label Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500">
                    Category <span className="text-rose-500">*</span>
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(!showAddCategory)}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Create New</span>
                  </button>
                </div>

                {showAddCategory ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="New category name"
                      className="text-xs h-10 rounded-xl"
                    />
                    <Button
                      type="button"
                      disabled={addingCategory}
                      onClick={handleCreateCategory}
                      className="bg-black text-white text-xs h-10 px-3 rounded-xl shrink-0"
                    >
                      {addingCategory ? "..." : "Add"}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setShowAddCategory(false)}
                      className="text-xs text-gray-400 hover:text-black px-1"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <Select
                    value={form.category}
                    onValueChange={(val) => {
                      setForm({ ...form, category: val });
                      setErrorMessage("");
                    }}
                  >
                    <SelectTrigger className="w-full bg-gray-50/70 hover:bg-white text-gray-900 border-gray-200 rounded-xl h-11.5 text-sm font-semibold shadow-inner capitalize">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white rounded-2xl shadow-2xl border border-gray-100 max-h-56">
                      <SelectGroup>
                        <SelectLabel className="text-xs font-bold text-gray-400 uppercase">Available Categories</SelectLabel>
                        {categories.map((cat) => (
                          <SelectItem key={cat} value={cat} className="capitalize">
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Product Label / Badge */}
              <div>
                <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                  Highlight Badge Label
                </Label>
                <Select
                  value={form.label || "none"}
                  onValueChange={(val) => setForm({ ...form, label: val === "none" ? "" : val })}
                >
                  <SelectTrigger className="w-full bg-gray-50/70 hover:bg-white text-gray-900 border-gray-200 rounded-xl h-11.5 text-sm font-semibold shadow-inner">
                    <SelectValue placeholder="Select badge label (Optional)" />
                  </SelectTrigger>
                  <SelectContent className="bg-white rounded-2xl shadow-2xl border border-gray-100">
                    <SelectGroup>
                      <SelectItem value="none">None (Standard)</SelectItem>
                      <SelectItem value="Most Selling">🔥 Most Selling</SelectItem>
                      <SelectItem value="Best Seller">⭐ Best Seller</SelectItem>
                      <SelectItem value="Trending">⚡ Trending</SelectItem>
                      <SelectItem value="Limited Edition">💎 Limited Edition</SelectItem>
                      <SelectItem value="Hot Deal">🏷️ Hot Deal</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Upload Images */}
            <div>
              <Label className="block text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-1.5">
                Upload Images <span className="text-rose-500">*</span>
              </Label>
              
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="file-upload"
              />

              <label
                htmlFor="file-upload"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-black hover:bg-gray-800 text-white rounded-2xl text-xs font-bold cursor-pointer transition shadow-md active:scale-95 select-none"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Choose Images</span>
              </label>

              {form.images.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 py-3 mt-2">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative group w-20 h-20 bg-gray-50 rounded-2xl overflow-hidden border border-gray-200 p-1">
                      <img
                        src={URL.createObjectURL(img)}
                        alt="preview"
                        className="w-full h-full rounded-xl object-cover"
                      />
                      <button
                        type="button"
                        className="absolute top-1 right-1 bg-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-md hover:bg-rose-700 transition"
                        onClick={() => handleRemoveImage(i)}
                        title="Remove"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Customizable Option & Mark as Latest Switches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Customizable Switch */}
              <div className="flex items-start gap-3 p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100/80">
                <Switch
                  checked={form.is_customizable}
                  onCheckedChange={(val) => setForm({ ...form, is_customizable: val })}
                  className="mt-0.5"
                />
                <div>
                  <span className="text-xs font-extrabold text-purple-900 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-purple-600" />
                    Allow Custom Design
                  </span>
                  <span className="text-[11px] text-purple-700/80 font-medium block mt-0.5 leading-tight">
                    Customers can enter personalized design instructions on the store.
                  </span>
                </div>
              </div>

              {/* Latest Arrival Switch */}
              <div className="flex items-start gap-3 p-3.5 bg-gray-50/60 rounded-2xl border border-gray-100">
                <Switch
                  checked={form.latest}
                  onCheckedChange={(val) => setForm({ ...form, latest: val })}
                  className="mt-0.5"
                />
                <div>
                  <span className="text-xs font-extrabold text-gray-900 block">Mark as Latest Arrival</span>
                  <span className="text-[11px] text-gray-500 font-medium block mt-0.5 leading-tight">
                    Show "NEW" badge on customer product feed.
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black hover:bg-gray-800 text-white font-extrabold rounded-2xl py-3.5 text-xs sm:text-sm uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Uploading & Creating Product...</span>
                </>
              ) : (
                <span>Add Product</span>
              )}
            </Button>
          </form>

        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AddProduct;
