import { useState, useEffect, useCallback } from "react";
import locationService from "@/services/location.service";
import { LocationArea } from "@/types/UI";

export const useLocation = () => {
  const [locations, setLocations] = useState<LocationArea[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // State UI (Modal & Form)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [areaInput, setAreaInput] = useState<string>("");
  const [statusInput, setStatusInput] = useState<string>("tersedia");


  const fetchLocations = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await locationService.getLocation();
      if (response.data?.success && Array.isArray(response.data.data)) {
        setLocations(response.data.data);
      } else {
        setLocations([]);
      }
    } catch (error) {
      console.error("Gagal mengambil data lokasi:", error);
      setLocations([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetching
  useEffect(() => {
    const isMounted = true;

    const initFetch = async () => {
      if(isMounted) {
        await fetchLocations();
      }
    }
    
    initFetch();

    return () => {
      isMounted = false
    }
  }, [fetchLocations]);

  // Handler Tambah & Update Wilayah
  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();

    const rawPayload: LocationArea = {
      _id: isEditMode ? selectedId : undefined,
      area: areaInput,
      status: statusInput,
    };

    try {
      if (isEditMode) {
        const { _id, ...cleanPayload } = rawPayload;

        await locationService.updateLocation(cleanPayload, selectedId);
        alert("Wilayah jangkauan berhasil diperbarui!");
      } else {
        await locationService.addLocation(rawPayload);
        alert("Wilayah jangkauan baru berhasil ditambahkan!");
      }

      closeModal();
      await fetchLocations();
    } catch (error: any) {
      console.error("Gagal menyimpan lokasi:", error);
      alert(error?.response?.data?.message || "Terjadi kesalahan pada sistem.");
    }
  };

  // Handler
  const handleDeleteLocation = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus wilayah ini?")) return;
    try {
      await locationService.removeLocationById(id);
      alert("Wilayah berhasil dihapus!");
      await fetchLocations();
    } catch (error: any) {
      console.error("Gagal menghapus lokasi:", error);
      alert(error?.response?.data?.message || "Gagal menghapus data.");
    }
  };

  // Navigation Modals
  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedId("");
    setAreaInput("");
    setStatusInput("tersedia");
    setIsModalOpen(true);
  };

  const openEditModal = (loc: LocationArea) => {
    setIsEditMode(true);
    setSelectedId(loc._id || "");
    setAreaInput(loc.area);
    setStatusInput(loc.status);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedId("");
    setAreaInput("");
  };

  return {
    locations,
    isLoading,
    isModalOpen,
    isEditMode,
    areaInput,
    statusInput,
    setAreaInput,
    setStatusInput,
    openAddModal,
    openEditModal,
    closeModal,
    handleSaveLocation,
    handleDeleteLocation,
  };
};
