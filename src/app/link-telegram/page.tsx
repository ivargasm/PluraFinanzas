'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { API_URL } from '../lib/constants';

function LinkTelegramContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'confirm' | 'loading' | 'success' | 'error'>(
    token ? 'confirm' : 'error'
  );
  const [message, setMessage] = useState(
    token
      ? ''
      : 'Enlace inválido o incompleto. Envía /start al bot de Telegram para obtener un enlace válido.'
  );

  const handleConfirmLink = async () => {
    if (!token) return;
    setStatus('loading');

    try {
      const params = new URLSearchParams({ token });
      const res = await fetch(`${API_URL}/telegram/link?${params.toString()}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (res.status === 401) {
        setStatus('error');
        setMessage('Debes iniciar sesión primero para vincular tu cuenta de Telegram.');
        return;
      }

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || 'Error al vincular cuenta');
      }

      setStatus('success');
      setMessage('¡Cuenta vinculada exitosamente! Ahora puedes usar el bot de Telegram.');
    } catch (error: unknown) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Error al vincular cuenta');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full p-8 border rounded-lg bg-card text-center">
        {status === 'confirm' && (
          <>
            <div className="text-5xl mb-4">🤖</div>
            <h2 className="text-2xl font-bold mb-2">Vincular cuenta de Telegram</h2>
            <p className="text-muted-foreground mb-6">
              Confirma que deseas vincular este chat de Telegram con tu cuenta actual de PluraFinanzas.
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={handleConfirmLink} className="w-full">
                ✅ Confirmar vinculación
              </Button>
              <Button variant="outline" onClick={() => router.push('/dashboard')} className="w-full">
                Cancelar
              </Button>
            </div>
          </>
        )}

        {status === 'loading' && (
          <>
            <div className="text-4xl mb-4">⏳</div>
            <h2 className="text-2xl font-bold mb-2">Vinculando cuenta...</h2>
            <p className="text-muted-foreground">Espera un momento</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold mb-2 text-green-600">¡Listo!</h2>
            <p className="text-muted-foreground mb-6">{message}</p>
            <div className="space-y-2 text-sm text-left bg-muted p-4 rounded mb-6">
              <p className="font-semibold">Cómo usar el bot:</p>
              <p>• Envía: <code className="bg-background px-1 rounded">50 comida pizza</code></p>
              <p>• Usa <code className="bg-background px-1 rounded">/resumen</code> para ver gastos del mes</p>
              <p>• Envía una foto de tu ticket para extraer los gastos</p>
            </div>
            <Button onClick={() => router.push('/dashboard')} className="w-full">
              Ir al Dashboard
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold mb-2 text-red-600">No se pudo vincular</h2>
            <p className="text-muted-foreground mb-6">{message}</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => router.push('/auth/login')} variant="outline" className="w-full">
                Iniciar sesión
              </Button>
              <Button onClick={() => router.push('/dashboard')} className="w-full">
                Volver al Dashboard
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function LinkTelegramPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Cargando...</div>}>
      <LinkTelegramContent />
    </Suspense>
  );
}
