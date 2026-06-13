import React from 'react';
import { Cpu } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/5 bg-cyber-dark/80 backdrop-blur-sm py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-gradient-to-tr from-cyber-blue to-cyber-purple">
            <Cpu size={16} className="text-black" />
          </div>
          <span className="text-sm font-semibold tracking-wider text-slate-300">
            BOOKO <span className="text-cyber-blue text-xs">STELLAR</span>
          </span>
        </div>
        
        <p className="text-xs text-slate-500 text-center md:text-right">
          &copy; {new Date().getFullYear()} Booko Inc. Optimized for revenue maximization via Dynamic Slot Pricing. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
