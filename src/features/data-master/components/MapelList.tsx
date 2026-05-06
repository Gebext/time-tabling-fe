import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MapelService, Mapel } from "../services/mapel.service";
import { DataTable } from "@/components/ui/DataTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GenericFormModal, FormField } from "@/components/ui/GenericFormModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export const MapelList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = "mapelPage";
  const searchParam = "mapelQ";
  const page = parseInt(searchParams.get(pageParam) || "1", 10);
  const search = searchParams.get(searchParam) || "";
  const updatePage = (p: number) => {
    const nextParams = new URLSearchParams(searchParams);
    if (p === 1) {
      nextParams.delete(pageParam);
    } else {
      nextParams.set(pageParam, p.toString());
    }
    setSearchParams(nextParams);
  };
  const updateSearch = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set(searchParam, value);
    } else {
      nextParams.delete(searchParam);
    }
    nextParams.delete(pageParam);
    setSearchParams(nextParams);
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Mapel | null>(null);

  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["mapels", page, search],
    queryFn: () => MapelService.getAll(page, 10, search),
  });
  const mapels = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const createMutation = useMutation({
    mutationFn: MapelService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mapels"] });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: MapelService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mapels"] });
      setDeleteConfirm(null);
    },
  });

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.mapel_id);
    }
  };

  const formFields: FormField[] = [
    {
      name: "nama_mapel",
      label: "Nama Mapel",
      placeholder: "contoh: Matematika",
      required: true,
    },
    {
      name: "mgmp",
      label: "Hari MGMP",
      placeholder: "Senin/Selasa/dsb",
      required: true,
    },
    {
      name: "jam_per_minggu",
      label: "Jam/Minggu",
      type: "number",
      required: true,
    },
  ];

  const columns = [
    { header: "ID", accessor: "mapel_id" as const },
    { header: "Kode", accessor: "kode_mapel" as const },
    { header: "Nama Mapel", accessor: "nama_mapel" as const },
    { header: "Hari MGMP", accessor: "mgmp" as const },
    { header: "Jam/Minggu", accessor: "jam_per_minggu" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Mata Pelajaran</h3>
          <p className="text-sm text-muted-foreground">
            Daftar mata pelajaran beserta jam tatap muka per minggu.
          </p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Tambah Mapel
        </Button>
      </div>
      <Input
        value={search}
        onChange={(e) => updateSearch(e.target.value)}
        placeholder="Cari mapel (kode/nama/mgmp)..."
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        data={mapels}
        isLoading={isLoading}
        onDelete={(item) => setDeleteConfirm(item)}
        pagination={{
          page,
          perPage: 10,
          total,
          onPageChange: updatePage,
        }}
      />

      <GenericFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tambah Mapel Baru"
        description="Tambahkan mapel dan pengaturan hari MGMP. Kode mapel dibuat otomatis oleh sistem."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = {
            ...data,
            jam_per_minggu: parseInt(data.jam_per_minggu),
          };
          createMutation.mutate(payload);
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Hapus Mapel"
        message={`Anda yakin menghapus mata pelajaran ${deleteConfirm?.nama_mapel}? Relasi pengajaran terkait akan dihapus.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
