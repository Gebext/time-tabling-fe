import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { GuruService, Guru } from "../services/guru.service";
import { DataTable } from "@/components/ui/DataTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GenericFormModal, FormField } from "@/components/ui/GenericFormModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export const GuruList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = "guruPage";
  const searchParam = "guruQ";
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
  const [deleteConfirm, setDeleteConfirm] = useState<Guru | null>(null);

  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["gurus", page, search],
    queryFn: () => GuruService.getAll(page, 10, search),
  });
  const gurus = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const createMutation = useMutation({
    mutationFn: GuruService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gurus"] });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: GuruService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gurus"] });
      setDeleteConfirm(null);
    },
  });

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.guru_id);
    }
  };

  const formFields: FormField[] = [
    {
      name: "nama_guru",
      label: "Nama Lengkap",
      placeholder: "contoh: Budi Santoso",
      required: true,
    },
  ];

  const columns = [
    { header: "ID", accessor: "guru_id" as const },
    { header: "Kode", accessor: "kode_guru" as const },
    { header: "Nama Guru", accessor: "nama_guru" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Data Guru</h3>
          <p className="text-sm text-muted-foreground">
            Daftar tenaga pengajar akademik.
          </p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Tambah Guru
        </Button>
      </div>
      <Input
        value={search}
        onChange={(e) => updateSearch(e.target.value)}
        placeholder="Cari guru (kode/nama)..."
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        data={gurus}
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
        title="Tambah Guru Baru"
        description="Masukkan nama lengkap guru. Kode guru dibuat otomatis oleh sistem."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => createMutation.mutate(data)}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Hapus Guru"
        message={`Apakah Anda yakin ingin menghapus ${deleteConfirm?.nama_guru}? Tindakan ini tidak dapat dibatalkan.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
