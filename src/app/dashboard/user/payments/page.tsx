"use client";

import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import LoadingSkeleton from "@/components/shared/loading";
import { Button } from "@/components/ui/button";

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleCopy = async (text: string, label = "ID") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(text);
      toast.success("Copied!", {
        description: `${label} ${text} copied to clipboard.`,
      });
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error("Copy Failed", {
        description: "Could not copy to clipboard.",
      });
    }
  };

  const handleRetryPayment = async (parcelId: string) => {
    if (!parcelId) {
      toast.error("Unavailable", {
        description: "Parcel reference missing for this transaction.",
      });
      return;
    }

    try {
      setRetryingId(parcelId);
      const token = localStorage.getItem("accessToken");
      const BACKEND_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://desh-parcel-backend.vercel.app";

      const res = await fetch(`${BACKEND_URL}/api/v1/payments/init`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ parcelId }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to initialize payment");
      }

      const gatewayUrl =
        result?.data?.GatewayPageURL ||
        result?.data?.paymentUrl ||
        result?.data?.url;

      if (gatewayUrl) {
        window.location.href = gatewayUrl;
      } else {
        toast.success("Payment Initiated", {
          description: "Payment session updated.",
        });
        fetchPayments();
      }
    } catch (error: any) {
      toast.error("Retry Failed", {
        description: error.message || "Could not restart payment.",
      });
    } finally {
      setRetryingId(null);
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("accessToken");
      const BACKEND_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "https://desh-parcel-backend.vercel.app";

      const res = await fetch(`${BACKEND_URL}/api/v1/users/my-payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to fetch payment history");

      setPayments(result.data);
    } catch (error: any) {
      toast.error("Error", {
        description: error.message || "Could not fetch payment records.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSkeleton type="table" count={5} />
      </div>
    );
  }

  // মোট সফল পেমেন্টের পরিমাণ হিসাব করা
  const totalSpent = payments
    .filter((p) => p.status === "SUCCESS")
    .reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#0b132b] border border-slate-200 dark:border-red-700/25 rounded-3xl p-6 lg:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold font-heading text-slate-900 dark:text-white">
            Payment & Transaction <span className="text-red-700">History</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-gray-300 mt-1">
            Review delivery fee payments, transaction gateways, and billing
            status logs.
          </p>
        </div>
        <div className="px-5 py-3 bg-slate-100 dark:bg-[#050814] border border-emerald-300 dark:border-emerald-500/30 rounded-2xl flex items-center gap-3 shadow-inner">
          <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-600 dark:text-gray-300">
              Total Paid Amount
            </p>
            <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
              ৳ {totalSpent.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Payments Table Container */}
      <div className="bg-white dark:bg-[#0b132b] border border-slate-200 dark:border-red-700/20 rounded-3xl p-6 shadow-xl overflow-hidden">
        {payments.length === 0 ? (
          <div className="py-20 text-center text-slate-500 dark:text-gray-400 text-xs uppercase tracking-wider font-semibold">
            No payment records found in your account.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                  <th className="py-4 px-4">Transaction & Parcel ID</th>
                  <th className="py-4 px-4">Parcel Info</th>
                  <th className="py-4 px-4">Gateway</th>
                  <th className="py-4 px-4">Amount</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 text-right">Date & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
                {payments.map((p) => {
                  const isSuccess = p.status === "SUCCESS";
                  const isPending = p.status === "PENDING";
                  const parcelId = p.parcelId || p.parcel?.id;
                  const trackingId = p.parcel?.trackingId;

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {p.transactionId || "N/A"}
                          </span>
                          {p.transactionId && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(p.transactionId, "Transaction ID")
                              }
                              title="Copy Transaction ID"
                              className="p-1 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-red-700/15 hover:text-red-700 text-slate-600 dark:text-gray-300 transition-colors cursor-pointer"
                            >
                              {copiedKey === p.transactionId ? (
                                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>

                        {trackingId && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[10px] font-mono text-red-700 font-semibold">
                              {trackingId}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(trackingId, "Tracking ID")
                              }
                              title="Copy Tracking ID"
                              className="p-0.5 rounded bg-slate-100 dark:bg-white/10 hover:text-red-700 text-slate-500 dark:text-gray-400 cursor-pointer"
                            >
                              {copiedKey === trackingId ? (
                                <Check className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="h-2.5 w-2.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-700 dark:text-gray-300">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {p.parcel?.category || "Shipment"}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate max-w-xs">
                          {p.parcel?.deliveryAddress}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-300 font-mono text-[10px] uppercase font-bold">
                          {p.gateway}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-extrabold text-slate-900 dark:text-white">
                        ৳ {p.amount}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            isSuccess
                              ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/30"
                              : isPending
                                ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-500/30"
                                : "bg-red-100 dark:bg-red-700/20 text-red-700 border-red-300 dark:border-red-700/30"
                          }`}
                        >
                          {isSuccess && <CheckCircle2 className="h-3 w-3" />}
                          {isPending && <Clock className="h-3 w-3" />}
                          {!isSuccess && !isPending && (
                            <XCircle className="h-3 w-3" />
                          )}
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right space-y-1.5">
                        <p className="text-slate-600 dark:text-gray-400 text-[11px]">
                          {new Date(p.createdAt).toLocaleString()}
                        </p>
                        {!isSuccess && parcelId && (
                          <Button
                            size="sm"
                            disabled={retryingId === parcelId}
                            onClick={() => handleRetryPayment(parcelId)}
                            className="h-7 px-3 text-[10px] font-bold uppercase bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-sm"
                          >
                            <CreditCard className="h-3 w-3 mr-1" />
                            {retryingId === parcelId
                              ? "Redirecting..."
                              : p.status === "FAILED"
                                ? "Retry Payment"
                                : "Pay Now"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}