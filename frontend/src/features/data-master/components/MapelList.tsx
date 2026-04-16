import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MapelService, Mapel } from '../services/mapel.service'
import { DataTable } from '@/components/ui/DataTable'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GenericFormModal, FormField } from '@/components/ui/GenericFormModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export const MapelList: React.FC = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Mapel | null>(null)

  const { data: mapels = [], isLoading } = useQuery({
    queryKey: ['mapels'],
    queryFn: MapelService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: MapelService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mapels'] })
      setIsModalOpen(false)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: MapelService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mapels'] })
      setDeleteConfirm(null)
    }
  })

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.mapel_id)
    }
  }

  const formFields: FormField[] = [
    { name: 'kode_mapel', label: 'Subject Code', placeholder: 'e.g. M01', required: true },
    { name: 'nama_mapel', label: 'Subject Name', placeholder: 'e.g. Mathematics', required: true },
    { name: 'mgmp', label: 'MGMP Day', placeholder: 'Senin/Selasa/etc', required: true },
    { name: 'jam_per_minggu', label: 'Hours/Week', type: 'number', required: true },
  ]

  const columns = [
    { header: 'ID', accessor: 'mapel_id' as const },
    { header: 'Kode', accessor: 'kode_mapel' as const },
    { header: 'Nama Mapel', accessor: 'nama_mapel' as const },
    { header: 'MGMP Day', accessor: 'mgmp' as const },
    { header: 'Hours/Week', accessor: 'jam_per_minggu' as const },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Subjects</h3>
          <p className="text-sm text-muted-foreground">Academic subjects and teaching hours per week.</p>
        </div>
        <Button 
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Subject
        </Button>
      </div>

      <DataTable 
        columns={columns} 
        data={mapels} 
        isLoading={isLoading}
        onDelete={(item) => setDeleteConfirm(item)}
      />

      <GenericFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Subject"
        description="Define a new academic subject and its MGMP constraints."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          const payload = { ...data, jam_per_minggu: parseInt(data.jam_per_minggu) }
          createMutation.mutate(payload)
        }}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Subject"
        message={`Are you sure you want to delete ${deleteConfirm?.nama_mapel}? All related assignments will be affected.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
