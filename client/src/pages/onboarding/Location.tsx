import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState, useEffect, useRef } from "react";

// Popular locations database for autocomplete
const POPULAR_LOCATIONS = [
  "New York, NY, USA",
  "Los Angeles, CA, USA", 
  "Chicago, IL, USA",
  "Houston, TX, USA",
  "Phoenix, AZ, USA",
  "Philadelphia, PA, USA",
  "San Antonio, TX, USA",
  "San Diego, CA, USA",
  "Dallas, TX, USA",
  "San Jose, CA, USA",
  "Austin, TX, USA",
  "Jacksonville, FL, USA",
  "Fort Worth, TX, USA",
  "Columbus, OH, USA",
  "Charlotte, NC, USA",
  "San Francisco, CA, USA",
  "Indianapolis, IN, USA",
  "Seattle, WA, USA",
  "Denver, CO, USA",
  "Boston, MA, USA",
  "Miami, FL, USA",
  "Atlanta, GA, USA",
  "London, UK",
  "Paris, France",
  "Berlin, Germany",
  "Madrid, Spain",
  "Rome, Italy",
  "Amsterdam, Netherlands",
  "Toronto, Canada",
  "Vancouver, Canada",
  "Sydney, Australia",
  "Melbourne, Australia",
  "Tokyo, Japan",
  "Seoul, South Korea",
  "Singapore",
  "Hong Kong",
  "Dubai, UAE",
  "Mumbai, India",
  "Delhi, India",
  "Bangalore, India",
  "São Paulo, Brazil",
  "Rio de Janeiro, Brazil",
  "Mexico City, Mexico",
  "Buenos Aires, Argentina"
];

export default function Location() {
  const [, setLocation] = useLocation();
  const [locationInput, setLocationInput] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on input
  useEffect(() => {
    if (locationInput.trim().length > 0) {
      const filtered = POPULAR_LOCATIONS.filter(location =>
        location.toLowerCase().includes(locationInput.toLowerCase())
      ).slice(0, 8); // Limit to 8 suggestions
      
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
      setSelectedIndex(-1);
      
      // Log search query for analytics
      console.log('Location search:', {
        query: locationInput,
        resultsCount: filtered.length,
        timestamp: new Date().toISOString()
      });
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [locationInput]);

  // Handle clicking outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node) &&
          inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/age-range');
  };

  const handleNext = () => {
    if (locationInput.trim()) {
      triggerHapticFeedback('selection');
      localStorage.setItem('nali_location', locationInput.trim());
      
      // Log location selection
      console.log('Location selected:', {
        location: locationInput.trim(),
        wasFromSuggestion: suggestions.includes(locationInput.trim()),
        timestamp: new Date().toISOString()
      });
      
      setLocation('/onboarding/goals');
    }
  };

  const handleSkip = () => {
    triggerHapticFeedback('light');
    console.log('Location skipped:', {
      timestamp: new Date().toISOString()
    });
    setLocation('/onboarding/goals');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocationInput(e.target.value);
  };

  const handleSuggestionClick = (suggestion: string) => {
    triggerHapticFeedback('light');
    setLocationInput(suggestion);
    setShowSuggestions(false);
    
    // Log suggestion selection
    console.log('Location suggestion selected:', {
      suggestion,
      originalQuery: locationInput,
      timestamp: new Date().toISOString()
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        } else if (locationInput.trim()) {
          handleNext();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center mb-8"
        >
          <button onClick={handleBack} className="p-2 -ml-2 rounded-lg">
            <ArrowLeft className="text-gray-600" size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Location</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-primary rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="mb-4">
            <MapPin className="text-primary mx-auto" size={48} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Where are you located?</h2>
          <p className="text-gray-600">This helps us connect you with local accountability partners</p>
        </motion.div>

        {/* Input with Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8 relative"
        >
          <div className="relative">
            <Input
              ref={inputRef}
              type="text"
              placeholder="e.g., New York, NY or London, UK"
              value={locationInput}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (suggestions.length > 0) {
                  setShowSuggestions(true);
                }
              }}
              className="w-full h-12 text-lg bg-[#ffffff] pr-10"
              autoComplete="off"
            />
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                ref={suggestionsRef}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto"
              >
                {suggestions.map((suggestion, index) => (
                  <motion.div
                    key={suggestion}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={`flex items-center px-4 py-3 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 ${
                      index === selectedIndex
                        ? 'bg-purple-50 text-purple-900'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <MapPin className="w-4 h-4 text-gray-400 mr-3 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">
                        {suggestion.split(',')[0]}
                      </div>
                      {suggestion.includes(',') && (
                        <div className="text-xs text-gray-500">
                          {suggestion.split(',').slice(1).join(',').trim()}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                
                {/* Footer hint */}
                <div className="px-4 py-2 text-xs text-gray-500 bg-gray-50 border-t border-gray-100">
                  Use arrow keys to navigate, Enter to select, Esc to close
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* No results message */}
          <AnimatePresence>
            {showSuggestions && suggestions.length === 0 && locationInput.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-4 text-center"
              >
                <div className="text-sm text-gray-500">
                  No matching locations found. You can still continue with your custom location.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <Button 
            onClick={handleNext}
            disabled={!locationInput.trim()}
            className="w-full h-12 text-lg"
            style={{ backgroundColor: '#f20789' }}
          >
            Continue
          </Button>
          
          <button
            onClick={handleSkip}
            className="w-full text-gray-500 hover:text-gray-700 transition-colors"
          >
            Skip for now
          </button>
        </motion.div>
      </div>
    </div>
  );
}