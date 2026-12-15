"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

interface PropertyGalleryProps {
  images: string[];
  title:  string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [current,   setCurrent]   = useState(0);
  const [lightbox,  setLightbox]  = useState(false);

  const prev = () => setCurrent((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setCurrent((i) => (i === images.length - 1 ? 0 : i + 1));

  if (images.length === 0) return null;

  return (
    <>
      <div className="relative rounded-2xl overflow-hidden bg-gray-100">
        <div className="relative h-72 sm:h-96">
          <Image
            src={images[current]}
            alt={`${title} - image ${current + 1}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 800px"
            priority
          />
          <button
            onClick={() => setLightbox(true)}
            className="absolute top-3 right-3 bg-black/40 text-white p-2 rounded-lg
              hover:bg-black/60 transition-colors"
          >
            <ZoomIn size={16} />
          </button>
        </div>

        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full
                shadow hover:bg-white transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full
                shadow hover:bg-white transition-colors"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-colors
                    ${i === current ? "bg-white" : "bg-white/50"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden
                border-2 transition-all
                ${i === current ? "border-blue-500" : "border-transparent"}`}
            >
              <Image src={img} alt="" fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center">
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 text-white p-2"
          >
            <X size={24} />
          </button>
          <button onClick={prev} className="absolute left-4 text-white p-2">
            <ChevronLeft size={32} />
          </button>
          <div className="relative w-full max-w-4xl h-[80vh]">
            <Image
              src={images[current]}
              alt={title}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
          <button onClick={next} className="absolute right-4 text-white p-2">
            <ChevronRight size={32} />
          </button>
        </div>
      )}
    </>
  );
}