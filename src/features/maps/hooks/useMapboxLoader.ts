"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    mapboxgl: any;
  }
}

let loadingPromise: Promise<void> | null = null;

function loadMapboxScript(): Promise<void> {
  if (typeof window !== "undefined" && window.mapboxgl) return Promise.resolve();
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel  = "stylesheet";
    css.href = "https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.css";
    document.head.appendChild(css);

    const script = document.createElement("script");
    script.src   = "https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.js";
    script.async = true;
    script.onload  = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Mapbox GL JS"));
    document.body.appendChild(script);
  });

  return loadingPromise;
}

export function useMapboxLoader() {
  const [loaded, setLoaded] = useState(false);
  const [error,  setError]  = useState<string | null>(null);

  useEffect(() => {
    loadMapboxScript()
      .then(() => setLoaded(true))
      .catch((e) => setError(e.message));
  }, []);

  return { loaded, error };
}