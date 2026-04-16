import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { SlotService, Slot } from '../services/slot.service'
import { DataTable } from '@/components/ui/DataTable'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GenericFormModal, FormField } from '@/components/ui/GenericFormModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'

export const SlotList: React.FC = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Slot | null>(null)

  const { data: list = [], isLoading } = useQuery({
    queryKey: ['slots'],
    queryFn: SlotService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: SlotService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] })
      setIsModalOpen(false)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: SlotService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots'] })
      setDeleteConfirm(null)
    }
  })

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.slot_id)
    }
  }

  const formFields: FormField[] = [
    { name: 'hari', label: 'Day', placeholder: 'e.g. Senin', required: true },
    { name: 'jam_mulai', label: 'Start Time', placeholder: 'e.g. 07:00', required: true },
    { name: 'jam_selesai', label: 'End Time', placeholder: 'e.g. 07:40', required: true },
  ]

  const columns = [
    { header: 'ID', accessor: 'slot_id' as const },
    { header: 'Day', accessor: 'hari' as const },
    { header: 'Start', accessor: 'jam_mulai' as const },
    { header: 'End', accessor: 'jam_selesai' as const },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-xl font-bold tracking-tight">Time Slots</h3>
          <p className="text-sm text-muted-foreground">Daily teaching periods and schedule durations.</p>
        </div>
        <Button 
          size="sm"
          icon={<Plus size={16} />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Slot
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
        title="Add New Time Slot"
        description="Define a new teaching period with specific day and time range."
        fields={formFields}
        isLoading={createMutation.isPending}
        onSubmit={(data) => createMutation.mutate(data)}
      />

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Time Slot"
        message={`Delete the time slot on ${deleteConfirm?.hari} at ${deleteConfirm?.jam_mulai}? This might cause gaps in the schedule.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
