"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPropertySchema, CreatePropertyInput } from "../validations/property.schema";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AMENITIES } from "@/lib/constants";
import { uploadImageToCloudinary, validateImageFile } from "@/utils/uploadImage";
import { useToast } from "@/hooks/useToast";
import { X, Upload, Loader2, MapPin, AlertTriangle, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { PropertyLocationPicker } from "@/features/maps/components/PropertyLocationPicker";
import { geocodeAddress, reverseGeocode } from "@/features/maps/services/geocode.service";
import { useDebounce } from "@/hooks/useDebounce";

interface PropertyFormProps {
  defaultValues?: Partial<CreatePropertyInput>;
  onSubmit:       (data: CreatePropertyInput) => Promise<void>;
  submitLabel?:   string;
}

type LocationPrecision = "exact" | "approximate";

function buildLocationQuery(fields: {
  address?: string | null;
  estate?:  string | null;
  city?:    string | null;
  state?:   string | null;
}): string {
  const parts = [fields.address, fields.estate, fields.city, fields.state]
    .map((part) => (part ?? "").trim())
    .filter(Boolean);
  if (parts.length === 0) return "";
  return [...parts, "Kenya"].join(", ");
}

export function PropertyForm({ defaultValues, onSubmit, submitLabel = "Save property" }: PropertyFormProps) {
  const toast = useToast();
  const [images,        setImages]        = useState<string[]>(defaultValues?.images ?? []);
  const [uploading,     setUploading]     = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(defaultValues?.amenities ?? []);

  // ── Map / coordinates state ──
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    defaultValues?.latitude !== undefined && defaultValues?.longitude !== undefined
      ? { lat: defaultValues.latitude, lng: defaultValues.longitude }
      : null
  );
  const [locationPrecision, setLocationPrecision] = useState<LocationPrecision | null>(
    defaultValues?.latitude !== undefined && defaultValues?.longitude !== undefined ? "exact" : null
  );
  const [resolvingLocation, setResolvingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreatePropertyInput>({
    resolver: zodResolver(createPropertySchema),
    defaultValues: {
      title:       defaultValues?.title       ?? "",
      description: defaultValues?.description ?? "",
      price:       defaultValues?.price,
      bedrooms:    defaultValues?.bedrooms,
      bathrooms:   defaultValues?.bathrooms,
      area:        defaultValues?.area,
      address:     defaultValues?.address     ?? "",
      city:        defaultValues?.city        ?? "",
      state:       defaultValues?.state       ?? "",
      zipCode:     defaultValues?.zipCode     ?? "",
      estate:      defaultValues?.estate      ?? "",
      images:      defaultValues?.images      ?? [],
      amenities:   defaultValues?.amenities   ?? [],
      latitude:    defaultValues?.latitude,
      longitude:   defaultValues?.longitude,
    },
  });

  const watchedAddress = watch("address");
  const watchedEstate  = watch("estate");
  const watchedCity    = watch("city");
  const watchedState   = watch("state");

  // Remember the location string we last filled programmatically (from a pin
  // or from geocoding) so manual-edit geocoding doesn't loop.
  const lastLocationTextRef = useRef(
    buildLocationQuery({
      address: defaultValues?.address,
      estate:  defaultValues?.estate,
      city:    defaultValues?.city,
      state:   defaultValues?.state,
    })
  );
  const locationSeq = useRef(0);

  const locationText = useMemo(
    () =>
      buildLocationQuery({
        address: watchedAddress,
        estate:  watchedEstate,
        city:    watchedCity,
        state:   watchedState,
      }),
    [watchedAddress, watchedEstate, watchedCity, watchedState]
  );
  const debouncedLocationText = useDebounce(locationText, 900);

  const applyLocationFields = useCallback(
    (fields: { address: string; estate: string; city: string; state: string; zipCode: string }) => {
      lastLocationTextRef.current = buildLocationQuery(fields);
      setValue("address", fields.address, { shouldValidate: true, shouldDirty: true });
      setValue("estate",  fields.estate,  { shouldValidate: true, shouldDirty: true });
      setValue("city",    fields.city,    { shouldValidate: true, shouldDirty: true });
      setValue("state",   fields.state,   { shouldValidate: true, shouldDirty: true });
      setValue("zipCode", fields.zipCode, { shouldValidate: true, shouldDirty: true });
    },
    [setValue]
  );

  // ── Pin picked / dragged / searched / geocoded → reverse-geocode details ──
  const handlePick = useCallback(
    async (lat: number, lng: number, options?: { approximate?: boolean }) => {
      setCoords({ lat, lng });
      setValue("latitude", lat,  { shouldValidate: true });
      setValue("longitude", lng, { shouldValidate: true });
      setLocationPrecision(options?.approximate ? "approximate" : "exact");
      setLocationError(null);

      const seq = ++locationSeq.current;
      setResolvingLocation(true);
      try {
        const details = await reverseGeocode(lat, lng);
        if (seq !== locationSeq.current) return;

        if (details) {
          applyLocationFields({
            address: details.address,
            estate:  details.estate,
            city:    details.city,
            state:   details.state,
            zipCode: details.zipCode,
          });
        } else {
          // Reverse geocoding unavailable — still fill what we know from the pin.
          applyLocationFields({
            address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            estate:  "",
            city:    "Nairobi",
            state:   "Nairobi County",
            zipCode: "",
          });
        }
      } finally {
        if (seq === locationSeq.current) setResolvingLocation(false);
      }
    },
    [applyLocationFields, setValue]
  );

  // ── Manual location details edit → place an approximate pin ──
  useEffect(() => {
    if (!debouncedLocationText) return;
    if (debouncedLocationText === lastLocationTextRef.current) return;
    if (debouncedLocationText.replace(/, Kenya$/, "").trim().length < 4) return;

    let cancelled = false;
    const seq = ++locationSeq.current;
    setResolvingLocation(true);
    setLocationError(null);

    (async () => {
      try {
        const result = await geocodeAddress(debouncedLocationText);
        if (cancelled || seq !== locationSeq.current) return;
        if (!result) {
          setLocationError("Couldn't find that location on the map. Click the map to place the pin manually.");
          return;
        }
        lastLocationTextRef.current = debouncedLocationText;
        setCoords({ lat: result.latitude, lng: result.longitude });
        setValue("latitude", result.latitude,  { shouldValidate: true });
        setValue("longitude", result.longitude, { shouldValidate: true });
        setLocationPrecision("approximate");

        // Fill any missing fields from the resolved point, but never
        // overwrite what the landlord typed manually.
        const details = await reverseGeocode(result.latitude, result.longitude);
        if (cancelled || seq !== locationSeq.current || !details) return;

        const current = getValues();
        const next = {
          address: (current.address ?? "").trim() || details.address,
          estate:  (current.estate  ?? "").trim() || details.estate,
          city:    (current.city    ?? "").trim() || details.city,
          state:   (current.state   ?? "").trim() || details.state,
          zipCode: (current.zipCode ?? "").trim() || details.zipCode,
        };
        applyLocationFields(next);
      } finally {
        if (!cancelled && seq === locationSeq.current) setResolvingLocation(false);
      }
    })();

    return () => { cancelled = true; };
  }, [debouncedLocationText, setValue, getValues, applyLocationFields]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    if (images.length + files.length > 10) {
      toast.error("Maximum 10 images allowed");
      return;
    }

    setUploading(true);
    try {
      const urls = await Promise.all(
        files.map(async (file) => {
          const err = validateImageFile(file);
          if (err) throw new Error(err);
          return uploadImageToCloudinary(file);
        })
      );
      const newImages = [...images, ...urls];
      setImages(newImages);
      setValue("images", newImages);
    } catch (err: any) {
      toast.error(err?.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url: string) {
    const updated = images.filter((i) => i !== url);
    setImages(updated);
    setValue("images", updated);
  }

  function toggleAmenity(value: string) {
    const updated = selectedAmenities.includes(value)
      ? selectedAmenities.filter((a) => a !== value)
      : [...selectedAmenities, value];
    setSelectedAmenities(updated);
    setValue("amenities", updated);
  }

  async function onFormSubmit(data: CreatePropertyInput) {
    if (images.length === 0) { toast.error("Please upload at least one image"); return; }
    if (!coords) { toast.error("Please pick your property's location on the map"); return; }

    const existingArea = defaultValues?.area;
    await onSubmit({
      ...data,
      // Area is no longer collected from landlords; preserve legacy values
      // when editing older listings and store 0 for new ones.
      area:      existingArea && existingArea > 0 ? existingArea : 0,
      zipCode:   data.zipCode ?? "",
      estate:    data.estate ?? "",
      images,
      amenities: selectedAmenities,
      latitude:  coords.lat,
      longitude: coords.lng,
    });
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <Input
        label="Property title"
        placeholder="e.g. Modern 2BR Apartment in Westlands"
        error={errors.title?.message}
        required
        {...register("title")}
      />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register("description")}
          rows={4}
          placeholder="Describe the property, features, surroundings..."
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm
            bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
        {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Price (KSh/mo)" type="number" required error={errors.price?.message} {...register("price", { valueAsNumber: true })} />
        <Input label="Bedrooms" type="number" required error={errors.bedrooms?.message} {...register("bedrooms", { valueAsNumber: true })} />
        <Input label="Bathrooms" type="number" step="0.5" required error={errors.bathrooms?.message} {...register("bathrooms", { valueAsNumber: true })} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
            <MapPin size={14} />
            Property location <span className="text-red-500">*</span>
          </label>
          {resolvingLocation && (
            <span className="flex items-center gap-1.5 text-xs text-blue-500">
              <Loader2 size={12} className="animate-spin" />
              Resolving location...
            </span>
          )}
        </div>

        <PropertyLocationPicker
          initialLat={coords?.lat}
          initialLng={coords?.lng}
          lat={coords?.lat}
          lng={coords?.lng}
          onPick={handlePick}
        />

        <div className="mt-2 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span>
            Latitude: <span className="font-mono text-gray-700 dark:text-gray-300">
              {coords ? coords.lat.toFixed(6) : "Not set"}
            </span>
          </span>
          <span>
            Longitude: <span className="font-mono text-gray-700 dark:text-gray-300">
              {coords ? coords.lng.toFixed(6) : "Not set"}
            </span>
          </span>
        </div>

        {!coords && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            Pick your property&apos;s location on the map above — the address details will be filled in automatically.
          </p>
        )}

        {coords && locationPrecision === "approximate" && (
          <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>
              Pin is not precise — it was placed approximately from the location details you entered or searched.
              Drag the pin or click the exact spot on the map to make it precise.
            </span>
          </div>
        )}

        {coords && locationPrecision === "exact" && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
            <CheckCircle2 size={13} />
            Location details were auto-filled from your map pin.
          </p>
        )}

        {locationError && (
          <p className="mt-2 text-xs text-red-500 dark:text-red-400">{locationError}</p>
        )}

        <div className="mt-4 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            Location details are filled automatically when you pick a pin. You can also type them
            manually — the pin will be placed approximately and you can drag it to refine.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Street address"
              placeholder="Auto-filled from map pin"
              error={errors.address?.message}
              {...register("address")}
            />
            <Input
              label="Estate / Neighbourhood"
              placeholder="Auto-filled from map pin"
              error={errors.estate?.message}
              {...register("estate")}
            />
            <Input
              label="City / Town"
              placeholder="Auto-filled from map pin"
              error={errors.city?.message}
              {...register("city")}
            />
            <Input
              label="County / State"
              placeholder="Auto-filled from map pin"
              error={errors.state?.message}
              {...register("state")}
            />
            <Input
              label="Postal code"
              placeholder="Auto-filled from map pin"
              error={errors.zipCode?.message}
              {...register("zipCode")}
            />
          </div>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amenities</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {AMENITIES.map((a) => (
            <label key={a.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAmenities.includes(a.value)}
                onChange={() => toggleAmenity(a.value)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">{a.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Photos <span className="text-red-500">*</span>
          <span className="text-xs text-gray-400 font-normal ml-1">(max 10 images, 5MB each)</span>
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
          {images.map((url) => (
            <div key={url} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
              <Image src={url} alt="Property" fill className="object-cover" sizes="120px" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5
                  opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>

        <label className={`flex items-center justify-center gap-2 border-2 border-dashed
          border-gray-300 dark:border-gray-700 rounded-xl py-6 cursor-pointer
          hover:border-blue-400 transition-colors
          ${uploading ? "pointer-events-none opacity-60" : ""}`}>
          {uploading ? <Loader2 size={20} className="animate-spin text-blue-500" /> : <Upload size={20} className="text-gray-400" />}
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {uploading ? "Uploading..." : "Click to upload photos"}
          </span>
          <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
        </label>
        {errors.images && <p className="text-xs text-red-500 mt-1">{errors.images.message}</p>}
      </div>

      <Button type="submit" loading={isSubmitting} fullWidth size="lg">
        {submitLabel}
      </Button>
    </form>
  );
}
