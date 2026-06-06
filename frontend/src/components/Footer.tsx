import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#030712] border-t border-slate-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img 
                src="/logo.jpg" 
                alt="ORA DESIGN" 
                className="h-8 w-8 rounded-full object-cover border border-slate-800" 
              />
              <span className="font-serif-brand font-bold tracking-widest text-base text-white">
                ORA
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Curating luxury digital peripherals and accessories designed to refine your everyday environment. Crafted with premium materials and design excellence.
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs font-bold text-slate-200 tracking-widest uppercase mb-4 font-serif-brand">Collections</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-blue-400 transition-colors">Premium Electronics</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Desk Accessories</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">New Offerings</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Signature Line</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-bold text-slate-200 tracking-widest uppercase mb-4 font-serif-brand">Support</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-blue-400 transition-colors">Inquiries</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-200 tracking-widest uppercase mb-4 font-serif-brand">Private Circle</h3>
            <p className="text-xs text-slate-400">
              Subscribe to receive updates, access to exclusive releases, and bespoke offerings.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                className="bg-slate-950 border border-slate-900 rounded px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 w-full"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider px-4 py-2 rounded transition-colors whitespace-nowrap"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-slate-900 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-slate-500 font-medium">
            &copy; {new Date().getFullYear()} ORA DESIGN. All rights reserved.
          </p>
          <div className="flex gap-4 text-[10px] text-slate-500 font-medium">
            <a href="#" className="hover:text-slate-400">Security</a>
            <span>&bull;</span>
            <a href="#" className="hover:text-slate-400">Compliance</a>
            <span>&bull;</span>
            <a href="#" className="hover:text-slate-400">System Logs</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
