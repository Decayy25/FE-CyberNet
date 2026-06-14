import React, { useEffect, useState } from "react";
import { Edit2, Trash2 } from "lucide-react";
import locationService from "@/services/location.service"
import { MembershipPlan } from "@/types/UI";

const MembershipTable = (): React.JSX.Element => {
  const [membership, setMembership] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);


  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const responseData = await getMembership();

        if (
          responseData?.data?.locations &&
          Array.isArray(responseData.data.locations)
        ) {
          setMembership(responseData.data.locations);
        } else {
          console.error(
            "Format data dari API tidak sesuai skema:",
            responseData,
          );
          setMembership([]);
        }
      } catch (error) {
        console.error("Gagal mengambil lokasi:", error);
        setMembership([]);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Helper untuk format rupiah
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // if(isLoading) return <LoadingScreen/>

  return (
    <div className="space-y-6">
      <div className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1F2937]/50 border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th className="px-6 py-4">Nama Paket / Kecepatan</th>
                <th className="px-6 py-4">Harga & Periode</th>
                <th className="px-6 py-4">Fitur Utama</th>
                <th className="px-6 py-4">Status Populer</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-sm text-gray-300">
              {membership.map((plan) => (
                <tr
                  key={plan._id}
                  className="hover:bg-[#1F2937]/20 transition-colors"
                >
                  <td className="px-6 py-4 font-medium text-white">
                    {plan.paket}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-emerald-400 font-mono font-semibold">
                      {formatRupiah(plan.price)}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {" "}
                      / {plan.period}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-0.5 max-w-xs">
                      {plan.features.map((feat, idx) => (
                        <span
                          key={idx}
                          className="text-xs text-gray-400 truncate"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {plan.isPopular ? (
                      <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        Popular Pack
                      </span>
                    ) : (
                      <span className="text-gray-600 text-xs">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button className="p-1.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-400 hover:text-blue-400 hover:border-blue-500/30 transition-all">
                      <Edit2 size={14} />
                    </button>
                    <button className="p-1.5 bg-gray-800 border border-gray-700 rounded-lg text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-all">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MembershipTable;
