"use client";

import { useState } from "react";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useDataStore } from "../store/dataStore";
import { createCategory, deleteCategory } from "../lib/api";
import { toast } from "sonner";
import { API_URL } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tag, Plus, Pencil, Trash2, Check, X } from "lucide-react";

interface CategoryManagerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export default function CategoryManager({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: CategoryManagerProps) {
  const { currentWorkspace } = useWorkspaceStore();
  const { categories, fetchCategories } = useDataStore();
  const [newCategoryName, setNewCategoryName] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const customCategories = categories.filter(
    (c) => c.is_custom ?? !String(c.id).startsWith("default_")
  );
  const defaultCategories = categories.filter(
    (c) => !(c.is_custom ?? !String(c.id).startsWith("default_"))
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!currentWorkspace || !trimmed) return;

    try {
      await createCategory(API_URL, trimmed, currentWorkspace.id);
      setNewCategoryName("");
      await fetchCategories(currentWorkspace.id);
      toast.success("Categoría creada");
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error("Error al crear categoría");
    }
  };

  const handleDelete = async (id: number) => {
    if (!currentWorkspace || Number.isNaN(id)) return;
    try {
      await deleteCategory(API_URL, id);
      await fetchCategories(currentWorkspace.id);
      toast.success("Categoría eliminada");
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Error al eliminar categoría");
    }
  };

  const startEdit = (id: number, name: string) => {
    if (Number.isNaN(id)) return;
    setEditingId(id);
    setEditingName(name);
  };

  const handleUpdate = async (id: number) => {
    const trimmed = editingName.trim();
    if (!currentWorkspace || !trimmed || Number.isNaN(id)) return;
    try {
      const res = await fetch(`${API_URL}/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: trimmed, workspace_id: currentWorkspace.id }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Error al actualizar categoría");
      }
      await fetchCategories(currentWorkspace.id);
      setEditingId(null);
      setEditingName("");
      toast.success("Categoría actualizada");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al actualizar");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Tag className="w-4 h-4" />
            <span>Categorías</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-0 overflow-hidden bg-card border-border">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="text-lg font-display font-bold text-foreground">
            Categorías del Workspace
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Organiza tus gastos con categorías predeterminadas y personalizadas.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          <form onSubmit={handleCreate} className="flex gap-2">
            <Input
              placeholder="Nueva categoría (ej. Mascotas, Café...)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />
            <Button type="submit" size="default" className="shrink-0">
              <Plus className="w-4 h-4" />
              Agregar
            </Button>
          </form>

          {/* Custom categories */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Personalizadas ({customCategories.length})
              </h4>
            </div>
            {customCategories.length === 0 ? (
              <p className="text-xs text-muted-foreground py-3 px-3 rounded-xl border border-dashed border-border text-center">
                Aún no creas categorías personalizadas en este workspace.
              </p>
            ) : (
              <div className="space-y-1.5">
                {customCategories.map((category) => {
                  const numericId = Number(category.id);
                  const isEditing = editingId === numericId;
                  return (
                    <div
                      key={category.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-border bg-surface-elevated/40"
                    >
                      {isEditing ? (
                        <>
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="h-8 flex-1"
                            autoFocus
                          />
                          <Button
                            size="icon-sm"
                            variant="default"
                            onClick={() => handleUpdate(numericId)}
                            aria-label="Guardar"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingId(null);
                              setEditingName("");
                            }}
                            aria-label="Cancelar"
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-sm font-medium text-foreground truncate">
                            {category.name}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => startEdit(numericId, category.name)}
                              aria-label="Editar categoría"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDelete(numericId)}
                              aria-label="Eliminar categoría"
                              className="h-7 w-7 text-muted-foreground hover:text-warm-coral"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Default categories */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Predeterminadas ({defaultCategories.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {defaultCategories.map((category) => (
                <Badge key={category.id} variant="outline" className="py-1 px-3 text-xs font-medium text-foreground">
                  {category.name}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
