import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { KelasService, Kelas } from '../services/kelas.service'
import { DataTable } from '@/components/ui/DataTable'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GenericFormModal, FormField } from '@/components/ui/GenericFormModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export const KelasList: React.FC = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Kelas | null>(null)

  const { data: list = [], isLoading } = useQuery({
    queryKey: ['kelas'],
    queryFn: KelasService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: KelasService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kelas'] })
      setIsModalOpen(false)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: KelasService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kelas'] })
      setDeleteConfirm(null)
    }
  })

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.kelas_id)
    }
  }

  const formFields: FormField[] = [
    { name: 'nama_kelas', label: 'Class Name', placeholder: 'e.g. 7A', required: true },
    { name: 'tingkatan', label: 'Grade Level', type: 'number', placeholder: 'e.g. 7', required: true },
  ]

  const columns = [
    { header: 'ID', accessor: 'kelas_id' as const },
    { header: 'Class Name', accessor: 'nama_kelas' as const },
    { header: 'Grade Level', accessor: 'tingkatan' as const },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Classes</h3>
          <p className="text-sm text-muted-foreground">School classes and assigned grade levels.</p>
        </div>
        <Button 
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Class
        </Button>
      </div>

      <DataTable 
        columns={columns} 
        data={list} 
        isLoading={isLoading}
        onDelete={(item) => setDeleteConfirm(item)}
      />

      <GenericFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Class"
        description="Register a new class and assign its grade level."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = { ...data, tingkatan: parseInt(data.tingkatan) }
          createMutation.mutate(payload)
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Class"
        message={`Are you sure you want to delete Class ${deleteConfirm?.nama_kelas}? This will remove all associated schedules for this class.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
