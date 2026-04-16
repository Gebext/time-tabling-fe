import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { WaliKelasService, WaliKelas } from '../services/wali.service'
import { GuruService } from '../services/guru.service'
import { KelasService } from '../services/kelas.service'
import { DataTable } from '@/components/ui/DataTable'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GenericFormModal, FormField } from '@/components/ui/GenericFormModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export const WaliList: React.FC = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<WaliKelas | null>(null)

  const { data: wali = [], isLoading: loadingWali } = useQuery({
    queryKey: ['wali'],
    queryFn: WaliKelasService.getAll,
  })

  const { data: gurus = [] } = useQuery({
    queryKey: ['gurus'],
    queryFn: GuruService.getAll,
  })

  const { data: kelas = [] } = useQuery({
    queryKey: ['kelas'],
    queryFn: KelasService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: WaliKelasService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wali'] })
      setIsModalOpen(false)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (item: WaliKelas) => WaliKelasService.delete(item.guru_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wali'] })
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
      label: 'Teacher (Wali)', 
      type: 'select', 
      required: true,
      options: gurus.map(g => ({ value: g.guru_id, label: g.nama_guru }))
    },
    { 
      name: 'kelas_id', 
      label: 'Class', 
      type: 'select', 
      required: true,
      options: kelas.map(k => ({ value: k.kelas_id, label: k.nama_kelas }))
    },
  ]

  const columns = [
    { 
      header: 'Teacher (Wali)', 
      accessor: (item: any) => gurus.find(g => g.guru_id === item.guru_id)?.nama_guru || `ID: ${item.guru_id}`
    },
    { 
      header: 'Class', 
      accessor: (item: any) => kelas.find(k => k.kelas_id === item.kelas_id)?.nama_kelas || `ID: ${item.kelas_id}`
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Homeroom Teachers</h3>
          <p className="text-sm text-muted-foreground">Assigned homeroom leaders (Wali Kelas) for each class.</p>
        </div>
        <Button 
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Assign Wali
        </Button>
      </div>

      <DataTable 
        columns={columns} 
        data={wali} 
        isLoading={loadingWali}
        onDelete={(item) => setDeleteConfirm(item)}
      />

      <GenericFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Assign Homeroom"
        description="Select a teacher and the class they will lead."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = {
            guru_id: parseInt(data.guru_id),
            kelas_id: parseInt(data.kelas_id)
          }
          createMutation.mutate(payload)
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Remove Homeroom"
        message="Remove this teacher from their homeroom assignment?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
