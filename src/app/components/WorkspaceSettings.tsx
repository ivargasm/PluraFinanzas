'use client';

import { useState } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { updateWorkspace } from '../lib/api';
import { API_URL } from '../lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function WorkspaceSettings() {
  const { currentWorkspace, fetchWorkspaces } = useWorkspaceStore();
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [open, setOpen] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && currentWorkspace) {
      setName(currentWorkspace.name);
      setBudget(currentWorkspace.monthly_budget?.toString() || '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace) return;

    try {
      const parsedBudget = budget.trim() !== '' ? parseFloat(budget) : undefined;
      await updateWorkspace(API_URL, currentWorkspace.id, {
        name: name.trim(),
        monthly_budget: parsedBudget,
      });
      await fetchWorkspaces();
      setOpen(false);
      toast.success('Configuración del workspace actualizada');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Error al actualizar workspace';
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-xs md:text-sm hover:text-info">
          ⚙️ <span className="md:inline">Config</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configuración del Workspace</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nombre</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Presupuesto Mensual</Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="Opcional"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
            <p className="text-xs text-gray-500 mt-1">
              Define un presupuesto mensual para control y alertas de gasto
            </p>
          </div>
          <Button type="submit">Guardar Cambios</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
