"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Building2 } from "lucide-react";

interface FullPageLoaderProps {
  show:    boolean;
  message?: string;
}

export function FullPageLoader({ show, message = "Loading..." }: FullPageLoaderProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="fullpage-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1,   opacity: 1 }}
            transition={{ delay: 0.05, duration: 0.25, ease: "backOut" }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                className="w-14 h-14 rounded-full border-[3px] border-blue-100 border-t-blue-600"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Building2 size={22} className="text-blue-600" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">{message}</p>
              <p className="text-xs text-gray-400 mt-1">Nyumba Sure</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}