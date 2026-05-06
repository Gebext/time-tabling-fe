import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { KelasService, Kelas } from "../services/kelas.service";
import { DataTable } from "@/components/ui/DataTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GenericFormModal, FormField } from "@/components/ui/GenericFormModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export const KelasList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = "kelasPage";
  const searchParam = "kelasQ";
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
  const [deleteConfirm, setDeleteConfirm] = useState<Kelas | null>(null);

  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["kelas", page, search],
    queryFn: () => KelasService.getAll(page, 10, search),
  });
  const list = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const createMutation = useMutation({
    mutationFn: KelasService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: KelasService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
      setDeleteConfirm(null);
    },
  });

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.kelas_id);
    }
  };

  const formFields: FormField[] = [
    {
      name: "nama_kelas",
      label: "Nama Kelas",
      placeholder: "contoh: 7A",
      required: true,
    },
    {
      name: "tingkatan",
      label: "Tingkat Kelas",
      type: "number",
      placeholder: "contoh: 7",
      required: true,
    },
  ];

  const columns = [
    { header: "ID", accessor: "kelas_id" as const },
    { header: "Nama Kelas", accessor: "nama_kelas" as const },
    { header: "Tingkatan", accessor: "tingkatan" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Data Kelas</h3>
          <p className="text-sm text-muted-foreground">
            Daftar kelas di sekolah beserta tingkatan kelas.
          </p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Tambah Kelas
        </Button>
      </div>
      <Input
        value={search}
        onChange={(e) => updateSearch(e.target.value)}
        placeholder="Cari kelas (nama/tingkatan)..."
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
        title="Tambah Kelas Baru"
        description="Daftarkan kelas baru beserta tingkatan kelasnya."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = { ...data, tingkatan: parseInt(data.tingkatan) };
          createMutation.mutate(payload);
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Hapus Kelas"
        message={`Apakah Anda yakin ingin menghapus kelas ${deleteConfirm?.nama_kelas}? Semua jadwal terkait kelas ini akan dihapus.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
