"use client";

import { useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPropertySchema, CreatePropertyInput } from "../validations/property.schema";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AMENITIES, NAIROBI_ESTATES } from "@/lib/constants";
import { uploadImageToCloudinary, validateImageFile } from "@/utils/uploadImage";
import { useToast } from "@/hooks/useToast";
import { X, Upload, Loader2, MapPin } from "lucide-react";
import Image from "next/image";
import { PropertyLocationPicker } from "@/features/maps/components/PropertyLocationPicker";
import { findApproximateCoordinatesForCity } from "@/features/maps/services/map.service";
import { geocodeAddress } from "@/features/maps/services/geocode.service";
import { useDebounce } from "@/hooks/useDebounce";

interface PropertyFormProps {
  defaultValues?: Partial<CreatePropertyInput>;
  onSubmit:       (data: CreatePropertyInput) => Promise<void>;
  submitLabel?:   string;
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
  const [geocoding, setGeocoding] = useState(false);
  const [addressForGeocode, setAddressForGeocode] = useState("");
  const debouncedAddress = useDebounce(addressForGeocode, 800);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreatePropertyInput>({
    resolver: zodResolver(createPropertySchema),
    defaultValues: {
      ...defaultValues,
      images:    defaultValues?.images    ?? [],
      amenities: defaultValues?.amenities ?? [],
      latitude:  defaultValues?.latitude,
      longitude: defaultValues?.longitude,
    },
  });

  const watchedEstate  = watch("estate");
  const watchedAddress = watch("address");
  const watchedCity    = watch("city");

  const handlePick = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
    setValue("latitude", lat);
    setValue("longitude", lng);
  }, [setValue]);

  const triggerGeocode = useCallback(async (query: string) => {
    if (query.trim().length < 5) return;
    setGeocoding(true);
    try {
      const result = await geocodeAddress(query);
      if (result) handlePick(result.latitude, result.longitude);
    } finally {
      setGeocoding(false);
    }
  }, [handlePick]);

  // Estate selected → try the fast DB-backed lookup first, fall back to Mapbox geocoding
  async function handleEstateChange(estate: string) {
    setValue("estate", estate);
    if (!estate) return;

    try {
      const result = await findApproximateCoordinatesForCity(estate);
      if (result) {
        handlePick(result.latitude, result.longitude);
        toast.success(`Map centered on ${estate}`);
        return;
      }
    } catch {
      // fall through to geocoding
    }

    await triggerGeocode(`${estate}, Nairobi, Kenya`);
  }

  function handleAddressBlur() {
    const combined = [watchedAddress, watchedEstate, watchedCity, "Kenya"]
      .filter(Boolean)
      .join(", ");
    setAddressForGeocode(combined);
  }

  // Fires whenever the debounced full address string settles
  useEffect(() => {
    if (debouncedAddress) triggerGeocode(debouncedAddress);
  }, [debouncedAddress, triggerGeocode]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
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
      toast.error(err.message);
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
    await onSubmit({ ...data, images, amenities: selectedAmenities, latitude: coords?.lat, longitude: coords?.lng });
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Input label="Price (KSh/mo)" type="number" required error={errors.price?.message} {...register("price", { valueAsNumber: true })} />
        <Input label="Bedrooms" type="number" required error={errors.bedrooms?.message} {...register("bedrooms", { valueAsNumber: true })} />
        <Input label="Bathrooms" type="number" step="0.5" required error={errors.bathrooms?.message} {...register("bathrooms", { valueAsNumber: true })} />
        <Input label="Area (m²)" type="number" required error={errors.area?.message} {...register("area", { valueAsNumber: true })} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Street address"
          required
          error={errors.address?.message}
          {...register("address")}
          onBlur={handleAddressBlur}
        />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Estate / Neighbourhood</label>
          <select
            value={watchedEstate ?? ""}
            onChange={(e) => handleEstateChange(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm
              bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select estate...</option>
            {NAIROBI_ESTATES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <Input
          label="City"
          required
          defaultValue="Nairobi"
          error={errors.city?.message}
          {...register("city")}
          onBlur={handleAddressBlur}
        />
        <Input label="County / State" required defaultValue="Nairobi County" error={errors.state?.message} {...register("state")} />
        <Input label="Postal code" required error={errors.zipCode?.message} {...register("zipCode")} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
            <MapPin size={14} />
            Exact location on map
          </label>
          {geocoding && (
            <span className="flex items-center gap-1.5 text-xs text-blue-500">
              <Loader2 size={12} className="animate-spin" /> Locating address...
            </span>
          )}
        </div>

        <PropertyLocationPicker
          initialLat={coords?.lat}
          initialLng={coords?.lng}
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
            No location pinned yet — this property won&apos;t appear in map or radius searches until you select a point above.
          </p>
        )}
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