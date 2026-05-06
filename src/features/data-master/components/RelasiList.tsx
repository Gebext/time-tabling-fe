import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RelasiService, RelasiGuruMapel } from "../services/relasi.service";
import { GuruService } from "../services/guru.service";
import { MapelService } from "../services/mapel.service";
import { DataTable } from "@/components/ui/DataTable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GenericFormModal, FormField } from "@/components/ui/GenericFormModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export const RelasiList: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = "relasiPage";
  const searchParam = "relasiQ";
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
  const [deleteConfirm, setDeleteConfirm] = useState<RelasiGuruMapel | null>(
    null,
  );

  const { data: paginatedData, isLoading: loadingRelasi } = useQuery({
    queryKey: ["relasi", page, search],
    queryFn: () => RelasiService.getAll(page, 10, search),
  });
  const relasi = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const { data: gurusResp } = useQuery({
    queryKey: ["gurus", "all"],
    queryFn: () => GuruService.getAll(1, 1000),
  });
  const gurus = gurusResp?.data || [];

  const { data: mapelsResp } = useQuery({
    queryKey: ["mapels", "all"],
    queryFn: () => MapelService.getAll(1, 1000),
  });
  const mapels = mapelsResp?.data || [];

  const createMutation = useMutation({
    mutationFn: (data: RelasiGuruMapel) => RelasiService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["relasi"] });
      setIsModalOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (item: RelasiGuruMapel) =>
      RelasiService.delete(item.guru_id, item.mapel_id, item.tingkatan),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["relasi"] });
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
      label: "Guru",
      type: "select",
      required: true,
      options: gurus.map((g) => ({ value: g.guru_id, label: g.nama_guru })),
    },
    {
      name: "mapel_id",
      label: "Mapel",
      type: "select",
      required: true,
      options: mapels.map((m) => ({ value: m.mapel_id, label: m.nama_mapel })),
    },
    {
      name: "tingkatan",
      label: "Tingkatan Kelas",
      type: "number",
      required: true,
      placeholder: "e.g. 7",
    },
    {
      name: "durasi",
      label: "Durasi (Total Jam)",
      type: "number",
      required: true,
      placeholder: "e.g. 24",
    },
  ];

  const columns = [
    {
      header: "Guru",
      accessor: (item: any) =>
        gurus.find((g) => g.guru_id === item.guru_id)?.nama_guru ||
        `ID: ${item.guru_id}`,
    },
    {
      header: "Mapel",
      accessor: (item: any) =>
        mapels.find((m) => m.mapel_id === item.mapel_id)?.nama_mapel ||
        `ID: ${item.mapel_id}`,
    },
    { header: "Tingkatan", accessor: "tingkatan" as const },
    { header: "Durasi", accessor: "durasi" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">
            Penugasan Guru Mapel
          </h3>
          <p className="text-sm text-muted-foreground">
            Relasi dan distribusi pengaturan guru mengajar mapel di tingkatan
            kelas tertentu.
          </p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Tambah Penugasan
        </Button>
      </div>
      <Input
        value={search}
        onChange={(e) => updateSearch(e.target.value)}
        placeholder="Cari penugasan (guru/mapel/tingkatan)..."
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        data={relasi}
        isLoading={loadingRelasi}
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
        title="Penugasan Baru"
        description="Tugaskan guru untuk memegang mata pelajaran pada tingkat kelas tertentu."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = {
            guru_id: parseInt(data.guru_id),
            mapel_id: parseInt(data.mapel_id),
            tingkatan: parseInt(data.tingkatan),
            durasi: parseInt(data.durasi),
          };
          createMutation.mutate(payload);
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Hapus Penugasan"
        message="Anda yakin ingin menghapus penugasan ini?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
