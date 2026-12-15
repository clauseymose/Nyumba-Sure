"use client";

import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { X, Bed, Bath, MapPin, ArrowRight } from "lucide-react";
import { PropertyMapPin } from "../types/map.types";
import { formatPrice } from "@/utils/formatCurrency";
import { transformCloudinaryUrl } from "@/lib/cloudinary-urls";

interface PropertyPopupProps {
  pin:     PropertyMapPin;
  onClose: () => void;
}

export const PropertyPopup = memo(function PropertyPopup({ pin, onClose }: PropertyPopupProps) {
  const image = transformCloudinaryUrl(
    pin.image ?? "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400",
    { width: 320, height: 180 }
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0,  scale: 1    }}
      exit={{    opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="absolute bottom-4 left-4 right-4 sm:left-4 sm:right-auto sm:w-72
        bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100
        dark:border-gray-800 overflow-hidden z-10"
    >
      <div className="relative h-32">
        <Image src={image} alt={pin.title} fill className="object-cover" sizes="288px" />
        <button
          onClick={onClose}
          className="absolute top-2 right-2 bg-white/90 dark:bg-gray-900/90 rounded-full p-1.5
            hover:bg-white dark:hover:bg-gray-900 transition-colors"
        >
          <X size={14} />
        </button>
        <span className="absolute bottom-2 left-2 bg-white/95 dark:bg-gray-900/95
          text-gray-900 dark:text-gray-100 font-bold text-sm px-2.5 py-1 rounded-full">
          {formatPrice(pin.price)}/mo
        </span>
      </div>

      <div className="p-3">
        <h4 className="font-semibold text-sm text-gray-900 dark:text-gray-100 line-clamp-1">
          {pin.title}
        </h4>
        <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          <MapPin size={11} />
          {pin.estate ? `${pin.estate}, ` : ""}{pin.city}
        </p>
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-600 dark:text-gray-400">
          <span className="flex items-center gap-1"><Bed size={12} /> {pin.bedrooms} bed</span>
          <span className="flex items-center gap-1"><Bath size={12} /> {pin.bathrooms} bath</span>
        </div>

        <Link
          href={`/tenant/property/${pin.id}`}
          className="flex items-center justify-center gap-1.5 mt-3 text-xs font-medium
            bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition-colors"
        >
          View details <ArrowRight size={12} />
        </Link>
      </div>
    </motion.div>
  );
});