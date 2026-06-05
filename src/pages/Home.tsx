import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Plane,
  TrainFront,
  Bus,
  Ship,
  Search,
  Calendar,
  MapPin,
  Users,
  ArrowRightLeft,
} from "lucide-react";
import { cn } from "../lib/utils";
import { AutocompleteInput } from "../components/AutocompleteInput";

type TransportType = "flight" | "train" | "bus" | "ship";

const TABS: { id: TransportType; label: string; icon: React.ElementType }[] = [
  { id: "flight", label: "Flights", icon: Plane },
  { id: "train", label: "Trains", icon: TrainFront },
  { id: "bus", label: "Buses", icon: Bus },
  { id: "ship", label: "Ships", icon: Ship },
];

const POPULAR_DESTINATIONS = [
  {
    name: "Hyderabad",
    country: "India",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Charminar_Hyderabad_1.jpg/960px-Charminar_Hyderabad_1.jpg",
    price: "From ₹2500",
  },
  {
    name: "Mumbai",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?q=80&w=800&auto=format&fit=crop",
    price: "From ₹4000",
  },
  {
    name: "Goa",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=800&auto=format&fit=crop",
    price: "From ₹3000",
  },
  {
    name: "New Delhi",
    country: "India",
    image:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=800&auto=format&fit=crop",
    price: "From ₹2000",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TransportType>("flight");
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    date: "",
    passengers: 1,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.from && formData.to && formData.date) {
      const searchParams = new URLSearchParams({
        type: activeTab,
        from: formData.from,
        to: formData.to,
        date: formData.date,
        passengers: formData.passengers.toString(),
      });
      navigate(`/results?${searchParams.toString()}`);
    }
  };

  const handleSwap = () => {
    setFormData((prev) => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  const searchDestination = (dest: string) => {
    const searchParams = new URLSearchParams({
      type: "flight",
      from: "Current Location",
      to: dest,
      date: new Date().toISOString().split("T")[0],
      passengers: "1",
    });
    navigate(`/results?${searchParams.toString()}`);
  };

  return (
    <div className="flex flex-col gap-12 pt-8 lg:pt-16 pb-20">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-5xl md:text-7xl font-semibold tracking-tight text-slate-900"
        >
          Book Your Next{" "}
          <span className="text-blue-600 block sm:inline">
            Adv
            <span className="relative">
              e
              <div className="absolute top-1/2 left-0 w-full h-[0.1em] bg-blue-600/30 transform -translate-y-1/2 rounded-full hidden" />
            </span>
            nture
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="text-lg md:text-xl text-slate-500 font-medium max-w-xl mx-auto"
        >
          Flights, trains, buses, and ships. All your transport options in one
          unified platform.
        </motion.p>
      </div>

      {/* Search Widget */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        className="w-full max-w-5xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100"
      >
        {/* Tabs */}
        <div className="flex divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/50 rounded-t-[2rem] overflow-hidden">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 relative flex flex-col items-center justify-center gap-2 py-6 px-4 transition-colors font-medium outline-none",
                  isActive
                    ? "text-blue-600 bg-white"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/50",
                )}
              >
                <Icon
                  className={cn(
                    "w-6 h-6",
                    isActive ? "text-blue-600" : "text-slate-400",
                  )}
                />
                <span>{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="p-6 md:p-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center relative">
            {/* Locations */}
            <div className="w-full lg:flex-2 flex flex-col sm:flex-row shadow-sm rounded-2xl border border-slate-200 relative bg-white z-50">
              <div className="flex-1 relative z-50">
                <AutocompleteInput
                  value={formData.from}
                  onChange={(val) => setFormData((p) => ({ ...p, from: val }))}
                  onPlaceSelect={(place) => {
                    setFormData((p) => ({
                      ...p,
                      from: place,
                    }));
                  }}
                  placeholder="Where from? (e.g. Hyderabad)"
                  className="bg-transparent"
                />
              </div>
              <div
                className="hidden sm:flex self-center items-center justify-center -mx-4 z-10 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm text-slate-400 hover:text-blue-600 hover:border-blue-200 cursor-pointer transition-colors"
                onClick={handleSwap}
              >
                <ArrowRightLeft className="w-4 h-4" />
              </div>
              <div className="h-px w-full sm:h-auto sm:w-px bg-slate-200 block" />
              <div className="flex-1 relative z-40">
                <AutocompleteInput
                  value={formData.to}
                  onChange={(val) => setFormData((p) => ({ ...p, to: val }))}
                  onPlaceSelect={(place) => {
                    setFormData((p) => ({
                      ...p,
                      to: place,
                    }));
                  }}
                  placeholder="Where to? (e.g. Mumbai)"
                  className="bg-transparent"
                />
              </div>
            </div>

            {/* Date & Passengers */}
            <div className="w-full lg:flex-1 flex gap-4">
              <div className="flex-1 relative shadow-sm rounded-2xl border border-slate-200 bg-white">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="date"
                  placeholder="Date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={formData.date}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, date: e.target.value }))
                  }
                  className="w-full pl-12 pr-4 py-4 md:py-5 bg-transparent border-none outline-none focus:ring-0 text-slate-900 font-medium"
                />
              </div>
              <div className="flex-1 relative shadow-sm rounded-2xl border border-slate-200 bg-white">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  value={formData.passengers}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      passengers: parseInt(e.target.value),
                    }))
                  }
                  className="w-full pl-12 pr-4 py-4 md:py-5 bg-transparent border-none outline-none focus:ring-0 text-slate-900 font-medium appearance-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? "Passenger" : "Passengers"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="w-full lg:w-auto self-stretch shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl px-8 py-4 md:py-5 shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 group"
            >
              <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="lg:hidden">Search Tickets</span>
            </button>
          </div>
        </form>
      </motion.div>

      {/* Popular Destinations section with Images */}
      <div className="max-w-7xl mx-auto w-full mt-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          Popular Destinations
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {POPULAR_DESTINATIONS.map((dest, i) => (
            <motion.div
              key={dest.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              onClick={() => searchDestination(dest.name)}
              className="group relative cursor-pointer rounded-3xl overflow-hidden aspect-[4/5] shadow-sm hover:shadow-xl transition-all border border-slate-100"
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 w-full">
                <span className="text-white/80 text-sm font-medium mb-1 block">
                  {dest.country}
                </span>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {dest.name}
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm">
                    {dest.price}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center opacity-0 transform translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                    <Search className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
