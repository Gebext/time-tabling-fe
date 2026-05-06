import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SlotService, Slot } from "../services/slot.service";
import { DataTable } from "@/components/ui/DataTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GenericFormModal, FormField } from "@/components/ui/GenericFormModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export const SlotList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = "slotPage";
  const searchParam = "slotQ";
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
  const [deleteConfirm, setDeleteConfirm] = useState<Slot | null>(null);

  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["slots", page, search],
    queryFn: () => SlotService.getAll(page, 10, search),
  });
  const list = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const createMutation = useMutation({
    mutationFn: SlotService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: SlotService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      setDeleteConfirm(null);
    },
  });

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.slot_id);
    }
  };

  const formFields: FormField[] = [
    {
      name: "hari",
      label: "Hari",
      placeholder: "contoh: Senin",
      required: true,
    },
    {
      name: "jam_mulai",
      label: "Jam Mulai",
      placeholder: "contoh: 07:00",
      required: true,
    },
    {
      name: "jam_selesai",
      label: "Jam Selesai",
      placeholder: "contoh: 07:40",
      required: true,
    },
  ];

  const columns = [
    { header: "ID", accessor: "slot_id" as const },
    { header: "Hari", accessor: "hari" as const },
    { header: "Mulai", accessor: "jam_mulai" as const },
    { header: "Selesai", accessor: "jam_selesai" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Slot Waktu</h3>
          <p className="text-sm text-muted-foreground">
            Daftar slot waktu kegiatan belajar mengajar harian.
          </p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Tambah Slot
        </Button>
      </div>
      <Input
        value={search}
        onChange={(e) => updateSearch(e.target.value)}
        placeholder="Cari slot (hari/jam)..."
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        data={list}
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
        title="Tambah Slot Waktu"
        description="Tambahkan periode belajar dengan spesifikasi hari dan waktu."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => createMutation.mutate(data)}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Hapus Slot Waktu"
        message={`Hapus slot pada hari ${deleteConfirm?.hari} jam ${deleteConfirm?.jam_mulai}? Ini dapat mengubah struktur tabel jadwal.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
