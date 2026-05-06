import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { WaliKelasService, WaliKelas } from "../services/wali.service";
import { GuruService } from "../services/guru.service";
import { KelasService } from "../services/kelas.service";
import { DataTable } from "@/components/ui/DataTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GenericFormModal, FormField } from "@/components/ui/GenericFormModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export const WaliList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = "waliPage";
  const searchParam = "waliQ";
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
  const [deleteConfirm, setDeleteConfirm] = useState<WaliKelas | null>(null);

  const { data: paginatedData, isLoading: loadingWali } = useQuery({
    queryKey: ["wali", page, search],
    queryFn: () => WaliKelasService.getAll(page, 10, search),
  });
  const wali = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const { data: gurusResp } = useQuery({
    queryKey: ["gurus", "all"],
    queryFn: () => GuruService.getAll(1, 1000),
  });
  const gurus = gurusResp?.data || [];

  const { data: kelasResp } = useQuery({
    queryKey: ["kelas", "all"],
    queryFn: () => KelasService.getAll(1, 1000),
  });
  const kelas = kelasResp?.data || [];

  const createMutation = useMutation({
    mutationFn: WaliKelasService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wali"] });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (item: WaliKelas) => WaliKelasService.delete(item.guru_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wali"] });
      setDeleteConfirm(null);
    },
  });

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm);
    }
  };

  const formFields: FormField[] = [
    {
      name: "guru_id",
      label: "Guru (Wali Kelas)",
      type: "select",
      required: true,
      options: gurus.map((g) => ({ value: g.guru_id, label: g.nama_guru })),
    },
    {
      name: "kelas_id",
      label: "Kelas",
      type: "select",
      required: true,
      options: kelas.map((k) => ({ value: k.kelas_id, label: k.nama_kelas })),
    },
  ];

  const columns = [
    {
      header: "Guru (Wali Kelas)",
      accessor: (item: any) =>
        gurus.find((g) => g.guru_id === item.guru_id)?.nama_guru ||
        `ID: ${item.guru_id}`,
    },
    {
      header: "Kelas",
      accessor: (item: any) =>
        kelas.find((k) => k.kelas_id === item.kelas_id)?.nama_kelas ||
        `ID: ${item.kelas_id}`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Wali Kelas</h3>
          <p className="text-sm text-muted-foreground">
            Daftar penugasan guru sebagai wali kelas di setiap kelas.
          </p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Tetapkan Wali
        </Button>
      </div>
      <Input
        value={search}
        onChange={(e) => updateSearch(e.target.value)}
        placeholder="Cari wali (id guru/kelas)..."
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        data={wali}
        isLoading={loadingWali}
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
        title="Tetapkan Wali Kelas"
        description="Pilih guru dan kelas yang didampingi."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = {
            guru_id: parseInt(data.guru_id),
            kelas_id: parseInt(data.kelas_id),
          };
          createMutation.mutate(payload);
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Hapus Wali Kelas"
        message="Hapus penugasan wali kelas untuk guru ini?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
