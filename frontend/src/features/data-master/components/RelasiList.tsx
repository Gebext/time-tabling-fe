import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { RelasiService, RelasiGuruMapel } from '../services/relasi.service'
import { GuruService } from '../services/guru.service'
import { MapelService } from '../services/mapel.service'
import { DataTable } from '@/components/ui/DataTable'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GenericFormModal, FormField } from '@/components/ui/GenericFormModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export const RelasiList: React.FC = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<RelasiGuruMapel | null>(null)

  const { data: relasi = [], isLoading: loadingRelasi } = useQuery({
    queryKey: ['relasi'],
    queryFn: RelasiService.getAll,
  })

  const { data: gurus = [] } = useQuery({
    queryKey: ['gurus'],
    queryFn: GuruService.getAll,
  })

  const { data: mapels = [] } = useQuery({
    queryKey: ['mapels'],
    queryFn: MapelService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: (data: RelasiGuruMapel) => RelasiService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relasi'] })
      setIsModalOpen(false)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (item: RelasiGuruMapel) => RelasiService.delete(item.guru_id, item.mapel_id, item.tingkatan),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['relasi'] })
      setDeleteConfirm(null)
    }
  })

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm)
    }
  }

  const formFields: FormField[] = [
    { 
      name: 'guru_id', 
      label: 'Teacher', 
      type: 'select', 
      required: true,
      options: gurus.map(g => ({ value: g.guru_id, label: g.nama_guru }))
    },
    { 
      name: 'mapel_id', 
      label: 'Subject', 
      type: 'select', 
      required: true,
      options: mapels.map(m => ({ value: m.mapel_id, label: m.nama_mapel }))
    },
    { 
      name: 'tingkatan', 
      label: 'Grade Level', 
      type: 'number', 
      required: true,
      placeholder: 'e.g. 7'
    },
    {
      name: 'durasi',
      label: 'Duration (Total Hours)',
      type: 'number',
      required: true,
      placeholder: 'e.g. 24'
    }
  ]

  const columns = [
    { 
      header: 'Teacher', 
      accessor: (item: any) => gurus.find(g => g.guru_id === item.guru_id)?.nama_guru || `ID: ${item.guru_id}`
    },
    { 
      header: 'Subject', 
      accessor: (item: any) => mapels.find(m => m.mapel_id === item.mapel_id)?.nama_mapel || `ID: ${item.mapel_id}`
    },
    { header: 'Grade', accessor: 'tingkatan' as const },
    { header: 'Duration', accessor: 'durasi' as const },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Teacher-Subject Assignments</h3>
          <p className="text-sm text-muted-foreground">Mapping teachers to subjects and grade levels.</p>
        </div>
        <Button 
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Assign Teacher
        </Button>
      </div>

      <DataTable 
        columns={columns} 
        data={relasi} 
        isLoading={loadingRelasi}
        onDelete={(item) => setDeleteConfirm(item)}
      />

      <GenericFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="New Assignment"
        description="Link a teacher to a specific subject and grade level."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = {
            guru_id: parseInt(data.guru_id),
            mapel_id: parseInt(data.mapel_id),
            tingkatan: parseInt(data.tingkatan),
            durasi: parseInt(data.durasi)
          }
          createMutation.mutate(payload)
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Remove Assignment"
        message="Are you sure you want to remove this teacher-subject assignment?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
