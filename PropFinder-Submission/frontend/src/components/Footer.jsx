import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#12263f] text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="bg-[#0d9488] p-2 rounded-xl text-white shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Prop<span className="text-[#14b8a6]">Finder</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              A centralized real estate portal connecting buyers, renters, and verified property agents with interactive maps, verified listings, and direct inquiry management.
            </p>
            <div className="pt-2 flex items-center space-x-3 text-xs text-teal-400 font-medium">
              <span>Verified Listings</span>
              <span>•</span>
              <span>OpenStreetMap</span>
              <span>•</span>
              <span>Zero Brokerage Fraud</span>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-teal-400 transition-colors">
                  Home Page
                </Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-teal-400 transition-colors">
                  All Properties
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-teal-400 transition-colors">
                  Interactive Map Explorer
                </Link>
              </li>
              <li>
                <Link to="/properties?listingType=sale" className="hover:text-teal-400 transition-colors">
                  Properties for Sale
                </Link>
              </li>
              <li>
                <Link to="/properties?listingType=rent" className="hover:text-teal-400 transition-colors">
                  Properties for Rent
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Property Categories */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Property Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/properties?propertyType=house" className="hover:text-teal-400 transition-colors">
                  Houses & Luxury Villas
                </Link>
              </li>
              <li>
                <Link to="/properties?propertyType=apartment" className="hover:text-teal-400 transition-colors">
                  Modern Apartments & Flats
                </Link>
              </li>
              <li>
                <Link to="/properties?propertyType=commercial" className="hover:text-teal-400 transition-colors">
                  Commercial Offices & Plazas
                </Link>
              </li>
              <li>
                <Link to="/properties?propertyType=plot" className="hover:text-teal-400 transition-colors">
                  Residential & Commercial Plots
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Portal Info */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Contact & Support
            </h3>
            <div className="flex items-start space-x-3 text-sm text-slate-400">
              <MapPin className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <span>Blue Area, Jinnah Avenue, Islamabad, Pakistan</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-slate-400">
              <Phone className="w-4 h-4 text-teal-400 shrink-0" />
              <span>+92 (51) 8899000</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-slate-400">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <span>support@propfinder.com</span>
            </div>
            <div className="pt-2">
              <span className="inline-block text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700">
                MentorTechz Project 8 • University Capstone
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} PropFinder Real Estate Portal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
