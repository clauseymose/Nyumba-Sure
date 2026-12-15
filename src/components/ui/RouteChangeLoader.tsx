"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export function RouteChangeLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [prev,    setPrev]    = useState(pathname);

  useEffect(() => {
    if (pathname !== prev) {
      setLoading(true);
      setPrev(pathname);
      const t = setTimeout(() => setLoading(false), 400);
      return () => clearTimeout(t);
    }
  }, [pathname, prev]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="route-loader"
          className="fixed top-0 left-0 right-0 z-[9998] h-[3px] bg-blue-600 origin-left"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85, transition: { duration: 0.35, ease: "easeOut" } }}
          exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.2, ease: "easeIn" } }}
        />
      )}
    </AnimatePresence>
  );
}