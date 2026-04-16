import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { GuruService, Guru } from '../services/guru.service'
import { DataTable } from '@/components/ui/DataTable'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GenericFormModal, FormField } from '@/components/ui/GenericFormModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export const GuruList: React.FC = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Guru | null>(null)

  const { data: gurus = [], isLoading } = useQuery({
    queryKey: ['gurus'],
    queryFn: GuruService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: GuruService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gurus'] })
      setIsModalOpen(false)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: GuruService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gurus'] })
      setDeleteConfirm(null)
    }
  })

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.guru_id)
    }
  }

  const formFields: FormField[] = [
    { name: 'kode_guru', label: 'Teacher Code', placeholder: 'e.g. T001', required: true },
    { name: 'nama_guru', label: 'Full Name', placeholder: 'e.g. Dr. John Doe', required: true },
  ]

  const columns = [
    { header: 'ID', accessor: 'guru_id' as const },
    { header: 'Kode', accessor: 'kode_guru' as const },
    { header: 'Nama Guru', accessor: 'nama_guru' as const },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Teachers</h3>
          <p className="text-sm text-muted-foreground">Directory of academic teaching staff.</p>
        </div>
        <Button 
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Teacher
        </Button>
      </div>

      <DataTable 
        columns={columns} 
        data={gurus} 
        isLoading={isLoading} 
        onDelete={(item) => setDeleteConfirm(item)}
      />

      <GenericFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Teacher"
        description="Enter the teacher's unique code and full name."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => createMutation.mutate(data)}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Teacher"
        message={`Are you sure you want to remove ${deleteConfirm?.nama_guru}? This action cannot be undone.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
