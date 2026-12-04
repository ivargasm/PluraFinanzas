'use client';

import { useState } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useDataStore } from '../store/dataStore';
import { createCategory, deleteCategory } from '../lib/api';
import { toast } from 'sonner';
import { API_URL } from '../lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function CategoryManager() {
  const { currentWorkspace } = useWorkspaceStore();
  const { categories, fetchCategories } = useDataStore();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!currentWorkspace || !trimmed) return;

    try {
      await createCategory(API_URL, trimmed, currentWorkspace.id);
      setNewCategoryName('');
      fetchCategories(currentWorkspace.id);
      toast.success('Categoría creada');
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error('Error al crear categoría');
    }
  };

  const handleDelete = async (id: number) => {
    if (!currentWorkspace || Number.isNaN(id)) return;
    try {
      await deleteCategory(API_URL, id);
      fetchCategories(currentWorkspace.id);
      toast.success('Categoría eliminada');
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Error al eliminar categoría');
    }
  };

  const startEdit = (id: number, name: string) => {
    if (Number.isNaN(id)) return;
    setEditingId(id);
    setEditingName(name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleUpdate = async (id: number) => {
    const trimmed = editingName.trim();
    if (!currentWorkspace || !trimmed || Number.isNaN(id)) return;
    try {
      const res = await fetch(`${API_URL}/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: trimmed, workspace_id: currentWorkspace.id }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al actualizar categoría');
      }
      fetchCategories(currentWorkspace.id);
      setEditingId(null);
      setEditingName('');
      toast.success('Categoría actualizada');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al actualizar');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-xs md:text-sm hover:text-info">
          📂 <span className="md:inline">Categorías</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Gestionar Categorías</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 max-h-[500px] overflow-y-auto">
          <form onSubmit={handleCreate} className="flex gap-2">
            <Input
              placeholder="Nueva categoría personalizada"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />
            <Button type="submit">Agregar</Button>
          </form>
          <div className="space-y-2">
            {categories.map((category) => {
              const isCustom =
                category.is_custom ?? !String(category.id).startsWith('default_');
              const numericId = isCustom ? Number(category.id) : NaN;

              return (
                <div
                  key={category.id}
                  className="flex justify-between items-center p-2 border rounded gap-2"
                >
                  {isCustom && editingId === numericId ? (
                    <>
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="flex-1"
                        autoFocus
                      />
                      <Button size="sm" onClick={() => handleUpdate(numericId)}>
                        Guardar
                      </Button>
                      <Button variant="outline" size="sm" onClick={cancelEdit}>
                        Cancelar
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="flex-1">
                        {category.icon ? `${category.icon} ` : ''}
                        {category.name}
                      </span>
                      {isCustom ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => startEdit(numericId, category.name)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(numericId)}
                          >
                            Eliminar
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded">
                          Predeterminada
                        </span>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
