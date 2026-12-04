'use client';

import { useState } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useDataStore, formatLocalDate } from '../store/dataStore';
import { createTransaction } from '../lib/api';
import { API_URL } from '../lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function TransactionForm() {
  const { currentWorkspace } = useWorkspaceStore();
  const { categories, fetchTransactions, dateFilter } = useDataStore();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(() => formatLocalDate(new Date()));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspace) return;

    const parsedAmount = parseFloat(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error('Ingresa un monto mayor a 0');
      return;
    }

    try {
      await createTransaction(API_URL, {
        amount: parsedAmount,
        description: description.trim() || null,
        workspace_id: currentWorkspace.id,
        category_id: categoryId
          ? categoryId.startsWith('default_')
            ? categoryId
            : parseInt(categoryId, 10)
          : null,
        // Usar mediodía local para evitar desfases de día por zona horaria UTC
        date: `${date}T12:00:00`,
      });
      setAmount('');
      setDescription('');
      setCategoryId('');
      setDate(formatLocalDate(new Date()));
      fetchTransactions(
        currentWorkspace.id,
        dateFilter.start || undefined,
        dateFilter.end || undefined
      );
      toast.success('Gasto registrado');
    } catch (error) {
      console.error('Error creating transaction:', error);
      toast.error(error instanceof Error ? error.message : 'Error al registrar gasto');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 p-4 border border-border rounded-lg bg-card"
    >
      <h3 className="text-lg font-semibold text-foreground">Registrar Gasto</h3>
      <div>
        <Label>Monto</Label>
        <Input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>
      <div>
        <Label>Descripción</Label>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div>
        <Label>Categoría</Label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
        >
          <option value="">Sin categoría</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label>Fecha</Label>
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          max={formatLocalDate(new Date())}
        />
      </div>
      <Button type="submit">Agregar Gasto</Button>
    </form>
  );
}
