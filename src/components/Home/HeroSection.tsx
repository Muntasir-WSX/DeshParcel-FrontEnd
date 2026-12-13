"use client";

import { motion } from "framer-motion";
import { ArrowRight, Search, ShieldCheck, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  const [trackingId, setTrackingId] = useState("");
  const router = useRouter();

  const handleTrackSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTrackingId = trackingId.trim();

    if (trimmedTrackingId) {
      router.push(`/Track?trackingId=${encodeURIComponent(trimmedTrackingId)}`);
    }
  };

  return (
    <section className="w-full bg-slate-50 pb-14 pt-28 text-slate-950 dark:bg-[#070b19] dark:text-white md:pb-20 md:pt-36">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 md:px-12 lg:grid-cols-12 lg:gap-14">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="space-y-6 md:space-y-8 lg:col-span-7"
        >
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-red-700/20 bg-red-700/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-red-800 dark:border-red-400/25 dark:bg-red-400/10 dark:text-red-200">
            <ShieldCheck className="h-4 w-4 text-red-700 dark:text-red-300" />
            Your trusted logistics partner
          </div>

          <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            Courier delivery that keeps{" "}
            <span className="text-red-700">Bangladesh moving.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-gray-300 md:text-lg">
            From a single parcel to daily business orders, get reliable pickup,
            clear tracking, and delivery across Bangladesh.
          </p>

          <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:items-center md:pt-4">
            <Link href="/create-parcel" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="group h-12 w-full cursor-pointer rounded-lg bg-red-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-800 sm:w-auto md:px-7"
              >
                <User className="mr-2 h-4 w-4" />
                Send a Parcel
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>

            <form
              onSubmit={handleTrackSubmit}
              className="flex w-full items-center rounded-lg border border-slate-300 bg-white p-1 shadow-sm transition-colors focus-within:border-red-700 focus-within:ring-2 focus-within:ring-red-700/15 dark:border-white/15 dark:bg-[#0b132b] sm:max-w-sm"
            >
              <Search
                aria-hidden="true"
                className="ml-3 mr-2 h-4 w-4 shrink-0 text-red-700"
              />
              <input
                type="text"
                value={trackingId}
                onChange={(event) => setTrackingId(event.target.value)}
                aria-label="Parcel tracking ID"
                placeholder="Enter tracking number"
                className="h-10 min-w-0 flex-1 border-none bg-transparent px-2 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-500 dark:text-white dark:placeholder:text-gray-400"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Track parcel"
                className="h-10 w-10 shrink-0 cursor-pointer rounded-md bg-slate-900 text-white hover:bg-red-700 dark:bg-white dark:text-slate-900 dark:hover:bg-red-700 dark:hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="relative lg:col-span-5"
        >
          <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-slate-200 shadow-xl dark:bg-[#111a31] sm:h-[400px] lg:h-[480px] xl:h-[540px]">
            <Image
              src="https://res.cloudinary.com/dnk0bvpym/image/upload/v1790876289/7533ef36f512067645af5b25bbd7fe39_xkvdym.jpg"
              alt="DeshParcel delivery rider"
              fill
              fetchPriority="high"
              sizes="(min-width: 1280px) 40vw, (min-width: 1024px) 45vw, 100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent p-6 pt-20">
              <p className="text-sm font-semibold text-white">
                Local delivery. Nationwide reach.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mx-auto mt-12 grid w-full max-w-7xl grid-cols-1 divide-y divide-slate-200 px-5 dark:divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 md:px-12"
      >
        <div className="flex flex-col justify-center py-4 sm:px-5 sm:py-0">
          <h2 className="mb-1 font-heading text-2xl font-bold text-slate-950 dark:text-white md:text-3xl">
            12+
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
            Merchant partners
          </p>
        </div>
        <div className="flex flex-col justify-center py-4 sm:px-5 sm:py-0">
          <h2 className="mb-1 font-heading text-2xl font-bold text-slate-950 dark:text-white md:text-3xl">
            1,000+
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
            Successful deliveries
          </p>
        </div>
        <div className="flex flex-col justify-center py-4 sm:px-5 sm:py-0">
          <h2 className="mb-1 font-heading text-2xl font-bold text-slate-950 dark:text-white md:text-3xl">
            64 districts
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
            Nationwide coverage
          </p>
        </div>
      </motion.div>
    </section>
  );
}
