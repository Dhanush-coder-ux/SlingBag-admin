import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { backend_url } from '../Utils/NetworkCalls';
import { Mail, Trash2, RefreshCw, MessageSquare, Clock, User, CheckCircle, Search, ExternalLink } from 'lucide-react';

const Enquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('token') || Cookies.get('access_token');
      const res = await axios.get(`${backend_url}/enquiries`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.status === 200) {
        setEnquiries(res.data);
      }
    } catch (e) {
      console.error("Error fetching enquiries:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this inquiry?")) return;
    setDeletingId(id);
    try {
      const token = Cookies.get('token') || Cookies.get('access_token');
      const res = await axios.delete(`${backend_url}/enquiry/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.status === 200) {
        setEnquiries((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (e) {
      console.error("Error deleting inquiry:", e);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const filteredEnquiries = enquiries.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.message?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="pb-24">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Customer Inquiries</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            View and respond to customer questions, feedback, and support requests.
          </p>
        </div>

        <button
          onClick={fetchEnquiries}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-gray-200 text-xs font-bold text-gray-800 shadow-sm hover:bg-gray-50 transition active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-black' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search Input & Counter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative flex-1 w-full flex items-center">
          <Search className="w-4 h-4 text-gray-400 ml-3 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inquiries by customer name, email, or keywords..."
            className="w-full py-2 px-3 bg-transparent text-xs sm:text-sm text-gray-900 placeholder-gray-400 outline-none font-medium"
          />
        </div>
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">
          {filteredEnquiries.length} {filteredEnquiries.length === 1 ? 'Inquiry' : 'Inquiries'}
        </span>
      </div>

      {/* Content List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm animate-pulse">
              <div className="flex justify-between mb-4">
                <div className="h-5 w-40 bg-gray-200 rounded"></div>
                <div className="h-4 w-28 bg-gray-200 rounded"></div>
              </div>
              <div className="h-4 w-60 bg-gray-200 rounded mb-2"></div>
              <div className="h-12 w-full bg-gray-100 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : filteredEnquiries.length > 0 ? (
        <div className="space-y-5">
          {filteredEnquiries.map((inquiry) => (
            <div
              key={inquiry.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    {inquiry.name ? inquiry.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-950">{inquiry.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <a
                        href={`mailto:${inquiry.email}`}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 hover:underline"
                      >
                        <Mail className="w-3 h-3" />
                        <span>{inquiry.email}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {inquiry.datetime
                        ? new Date(inquiry.datetime).toLocaleString('en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })
                        : 'Recent'}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDelete(inquiry.id)}
                    disabled={deletingId === inquiry.id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition disabled:opacity-50"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Message Body */}
              <div className="mt-4 bg-gray-50/70 p-4 rounded-2xl border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block mb-1">
                  Customer Message
                </span>
                <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {inquiry.message}
                </p>
              </div>

              {/* Quick Reply Button */}
              <div className="mt-4 flex justify-end">
                <a
                  href={`mailto:${inquiry.email}?subject=Re: Your Inquiry on Sling Bag Store`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white text-xs font-bold hover:bg-gray-800 transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reply via Email</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 px-4 text-center bg-white rounded-3xl border border-gray-100 shadow-sm my-6">
          <div className="w-16 h-16 rounded-3xl bg-gray-50 flex items-center justify-center mx-auto mb-4 text-gray-400">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-extrabold text-gray-900">No Inquiries Found</h3>
          <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
            {searchQuery
              ? "No messages match your search criteria. Try a different keyword."
              : "When customers submit the contact form on your store, their inquiries will appear here."}
          </p>
        </div>
      )}
    </div>
  );
};

export default Enquiries;
