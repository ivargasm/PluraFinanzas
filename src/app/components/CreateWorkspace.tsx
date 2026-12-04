'use client';

import { useState } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useWorkspaceLimit } from '../hooks/usePremiumCheck';
import { createWorkspace } from '../lib/api';
import { API_URL } from '../lib/constants';
import UpgradeModal from './UpgradeModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function CreateWorkspace() {
  const { fetchWorkspaces, setCurrentWorkspace } = useWorkspaceStore();
  const { canCreateWorkspace, limit } = useWorkspaceLimit();
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [open, setOpen] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (!canCreateWorkspace) {
      setOpen(false);
      setShowUpgradeModal(true);
      return;
    }

    try {
      const created = await createWorkspace(
        API_URL,
        trimmed,
        budget ? parseFloat(budget) : undefined
      );
      setName('');
      setBudget('');
      setOpen(false);
      await fetchWorkspaces();
      if (created?.id) {
        setCurrentWorkspace(created);
      }
      toast.success('Workspace creado exitosamente');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al crear workspace');
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            onClick={(e) => {
              if (!canCreateWorkspace) {
                e.preventDefault();
                setShowUpgradeModal(true);
              }
            }}
          >
            Crear Workspace
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear Nuevo Workspace</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                placeholder="Nombre del workspace (ej. Familia, Personal)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="Presupuesto mensual (opcional)"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
            {!canCreateWorkspace && (
              <p className="text-xs text-red-600 font-semibold">
                ⚠️ Límite alcanzado: Plan Free permite hasta {limit} workspaces. Actualiza a Premium para crear más.
              </p>
            )}
            <Button type="submit">Crear</Button>
          </form>
        </DialogContent>
      </Dialog>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName="Workspaces Ilimitados"
      />
    </>
  );
}
