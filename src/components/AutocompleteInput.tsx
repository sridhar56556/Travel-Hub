import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface AutocompleteInputProps {
  value: string;
  onPlaceSelect: (placeName: string) => void;
  onChange: (val: string) => void;
  className?: string;
  placeholder?: string;
}

// A robust list of common Indian and Global cities for quick offline fallback
const FALLBACK_CITIES = [
  "Hyderabad, India", "Mumbai, India", "New Delhi, India", "Bangalore, India",
  "Chennai, India", "Kolkata, India", "Pune, India", "Ahmedabad, India",
  "Goa, India", "Jaipur, India", "Lucknow, India", "Chandigarh, India",
  "New York, USA", "London, UK", "Dubai, UAE", "Singapore", "Paris, France",
  "Tokyo, Japan", "Sydney, Australia", "Toronto, Canada", "Berlin, Germany"
];

export function AutocompleteInput({ value, onPlaceSelect, onChange, className, placeholder }: AutocompleteInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!value || value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        // Quick local matches
        const localMatches = FALLBACK_CITIES.filter(c => c.toLowerCase().includes(value.toLowerCase()));
        
        let combined = [...localMatches];

        // Then try Nominatim to get real-world places dynamically
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&format=json&limit=5&featuretype=city`);
          if (res.ok) {
            const data = await res.json();
            const apiMatches = data.map((d: any) => d.display_name.split(',').slice(0, 3).join(', '));
            combined = Array.from(new Set([...localMatches, ...apiMatches])).slice(0, 6);
          }
        } catch (fetchErr) {
          // Ignore fetch errors, fallback handles it
        }

        setSuggestions(combined);
      } finally {
        setIsLoading(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 z-10 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-4 md:py-5 bg-transparent border-none outline-none focus:ring-0 placeholder:text-slate-400 text-slate-900 font-medium"
        required
      />
      
      <AnimatePresence>
        {isOpen && value.length >= 2 && (suggestions.length > 0 || isLoading) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-[calc(100%+8px)] left-0 right-0 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 min-w-[250px]"
          >
            {isLoading && suggestions.length === 0 ? (
              <div className="p-4 flex items-center justify-center text-slate-400 gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">Searching places...</span>
              </div>
            ) : (
              <ul className="max-h-64 overflow-y-auto py-2">
                {suggestions.map((suggestion, idx) => (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(suggestion);
                        onPlaceSelect(suggestion);
                        setIsOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-start gap-3 transition-colors"
                    >
                      <MapPin className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="text-slate-700 text-sm font-medium">{suggestion}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
