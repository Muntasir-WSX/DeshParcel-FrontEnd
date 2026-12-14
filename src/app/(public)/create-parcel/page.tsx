"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Image as ImageIcon,
  MapPin,
  Package,
  Phone,
  Tag,
  User,
  Weight,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function CreateParcelPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    receiverName: "",
    receiverPhone: "",
    pickupAddress: "",
    deliveryAddress: "",
    pickupDistrict: "",
    deliveryDistrict: "",
    weight: "",
    category: "",
  });
  const [parcelImage, setParcelImage] = useState<File | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pickupDistrict = params.get("pickupDistrict")?.trim().slice(0, 100);
    const deliveryDistrict = params.get("deliveryDistrict")?.trim().slice(0, 100);
    const category = params.get("category")?.trim().slice(0, 100);
    const requestedWeight = Number(params.get("weight"));
    const weight =
      Number.isFinite(requestedWeight) &&
      requestedWeight >= 0.1 &&
      requestedWeight <= 50
        ? String(requestedWeight)
        : undefined;

    setFormData((current) => ({
      ...current,
      pickupDistrict: pickupDistrict || current.pickupDistrict,
      deliveryDistrict: deliveryDistrict || current.deliveryDistrict,
      category: category || current.category,
      weight: weight ?? current.weight,
    }));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setParcelImage(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      const token = localStorage.getItem("accessToken");
      const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }
      if (!BACKEND_URL) {
        throw new Error("The parcel service is not configured.");
      }

      const data = new FormData();
      data.append("receiverName", formData.receiverName);
      data.append("receiverPhone", formData.receiverPhone);
      data.append("pickupAddress", formData.pickupAddress);
      data.append("deliveryAddress", formData.deliveryAddress);
      data.append("pickupDistrict", formData.pickupDistrict);
      data.append("deliveryDistrict", formData.deliveryDistrict);
      data.append("weight", formData.weight);
      data.append("category", formData.category);

      if (parcelImage) {
        data.append("image", parcelImage);
      }

      const res = await fetch(`${BACKEND_URL}/api/v1/parcels`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      const contentType = res.headers.get("content-type") || "";
      const responseText = await res.text();
      let result: {
        message?: string;
        error?: string;
        data?: { id?: string; trackingId?: string };
      } | null = null;

      if (responseText && contentType.includes("application/json")) {
        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error(
            "The backend returned malformed JSON while creating the parcel.",
          );
        }
      }

      if (!res.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            responseText
              .replace(/<[^>]*>/g, " ")
              .replace(/\s+/g, " ")
              .trim() ||
            `Parcel request failed (${res.status}).`,
        );
      }

      if (!result) {
        throw new Error(
          "The backend returned an invalid response while creating the parcel.",
        );
      }

      toast.success("Parcel Booked Successfully!", {
        description: `Redirecting to payment gateway...`,
      });

     
      const parcelId = result.data?.id;
      if (parcelId) {
        router.push(`/payment/${parcelId}`);
      } else {
        router.push("/dashboard/user");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error("Booking Failed", { description: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full pb-20 text-slate-900 dark:text-white space-y-12">
      {/* 1. Hero Banner Section (Centered Content) */}
      <motion.section
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full pt-44 pb-44 px-8 md:px-16 rounded-[2.5rem] overflow-hidden shadow-2xl border border-red-700/25 flex flex-col items-center justify-center text-center"
      >
        <div className="absolute inset-0 z-0">
          <Image
            src="https://res.cloudinary.com/dnk0bvpym/image/upload/v1791012807/6b5d791c1002361cf027e2abb4036429_nx8o3m.jpg"
            alt="Create Parcel Banner"
            sizes="100vw"
            fill
            priority
            className="object-cover object-center filter brightness-90 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/90 to-white/60 dark:from-[#070b19]/95 dark:via-[#070b19]/90 dark:to-[#070b19]/60 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 max-w-4xl space-y-6 flex flex-col items-center">
          <div className="trust-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/20 text-xs font-bold uppercase tracking-wider text-red-700 shadow-sm">
            <Package className="h-4 w-4 text-red-700" />
            Fast & Secure Shipping Network
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight font-heading text-slate-900 dark:text-white leading-[1.15]">
            Book a <span className="text-red-700">Parcel Shipment</span>
          </h1>
          <p className="text-slate-700 dark:text-gray-200 text-sm md:text-base max-w-2xl leading-relaxed font-normal">
            Fill in the shipment details below to dispatch your packages
            securely across nationwide delivery hubs with real-time tracking and
            trusted courier service.
          </p>
        </div>
      </motion.section>

      {/* 2. Create Parcel Form Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="max-w-4xl mx-auto px-4 md:px-0"
      >
        <div className="bg-white dark:bg-[#0b132b] border border-red-700/25 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-red-700/15 rounded-full blur-3xl pointer-events-none" />

          <div className="mb-8 border-b border-slate-200 dark:border-white/10 pb-4">
            <h2 className="text-lg md:text-xl font-extrabold font-heading text-slate-900 dark:text-white">
              Shipment Information Form
            </h2>
            <p className="text-xs text-slate-600 dark:text-gray-300">
              Provide accurate receiver and package specifications for smooth
              delivery handling.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Receiver Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-red-700" /> Receiver Name
                </label>
                <input
                  type="text"
                  name="receiverName"
                  value={formData.receiverName}
                  onChange={handleChange}
                  placeholder="e.g. Your Receiver's Name"
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>

              {/* Receiver Phone */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-red-700" /> Receiver Phone
                </label>
                <input
                  type="text"
                  name="receiverPhone"
                  value={formData.receiverPhone}
                  onChange={handleChange}
                  placeholder="017XXXXXXXX"
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pickup Address */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-red-700" /> Pickup Address
                </label>
                <textarea
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={handleChange}
                  placeholder="Enter complete pickup address..."
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700 h-24 resize-none"
                  required
                />
              </div>

              {/* Delivery Address */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-red-700" /> Delivery
                  Address
                </label>
                <textarea
                  name="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={handleChange}
                  placeholder="Enter complete destination address (e.g., Dhaka, Chattogram)..."
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700 h-24 resize-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300">
                  Pickup District
                </label>
                <input
                  type="text"
                  name="pickupDistrict"
                  value={formData.pickupDistrict}
                  onChange={handleChange}
                  placeholder="e.g. Dhaka, Cumilla"
                  maxLength={100}
                  required
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300">
                  Delivery District
                </label>
                <input
                  type="text"
                  name="deliveryDistrict"
                  value={formData.deliveryDistrict}
                  onChange={handleChange}
                  placeholder="e.g. Rajshahi, Barishal"
                  maxLength={100}
                  required
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Weight (kg) */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                  <Weight className="h-3.5 w-3.5 text-red-700" /> Weight (Kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="50"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="e.g. 1.5"
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-red-700" /> Parcel Category
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="Describe the parcel contents"
                  maxLength={100}
                  className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
                <p className="text-[11px] text-slate-500 dark:text-gray-400">
                  Backend keyword checks flag known prohibited items, but do
                  not verify every parcel. Unlisted or unclear items are not
                  automatically approved; ask support.
                </p>
              </div>
            </div>

            {/* Optional Parcel Image Upload */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-slate-600 dark:text-gray-300 flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-red-700" /> Parcel Image
                (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full bg-slate-100 dark:bg-[#050814] border border-slate-200 dark:border-white/15 text-slate-600 dark:text-gray-300 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:bg-red-700/20 file:text-red-700 hover:file:bg-red-700 hover:file:text-white rounded-xl text-xs cursor-pointer"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-end">
              <Button
                type="submit"
                disabled={loading}
                className="h-12 px-8 rounded-2xl text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-red-700/30 transition-all flex items-center gap-2"
              >
                {loading ? "Booking Parcel..." : "Confirm & Book Shipment"}{" "}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </motion.section>
    </div>
  );
}