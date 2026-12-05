interface CustomError extends Error {
    status?: number;
}

async function authFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const res = await fetch(input, {
        ...init,
        credentials: 'include',
    });

    if (res.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('plura:unauthorized'));
    }

    return res;
}

export const fetchUser = async (url: string) => {
    try {
        const res = await fetch(`${url}/auth/me`, { credentials: 'include' });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
};

export const login = async (email: string, password: string, url: string) => {
    const res = await fetch(`${url}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Credenciales incorrectas');
    }
    return res;
};

export const logout = async (url: string) => {
    const res = await fetch(`${url}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
    });
    return res;
};

export async function register(
    username: string,
    email: string,
    password: string,
    url: string,
    invitation_token?: string | null
) {
    const body = { username, email, password };
    const queryParams = invitation_token
        ? `?${new URLSearchParams({ invitation_token }).toString()}`
        : '';

    const res = await fetch(`${url}/auth/register${queryParams}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'Error al registrar usuario');
    }

    return data;
}

export async function forgot_password(url: string, email: string) {
    const res = await fetch(`${url}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al enviar el correo');
    }
    return res;
}

export async function reset_password(url: string, new_password: string, token: string) {
    const res = await fetch(`${url}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al restablecer la contraseña');
    }
    return res;
}

export async function refreshSession(url: string) {
    const res = await authFetch(`${url}/auth/refresh`, {
        method: 'POST',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'No se pudo renovar la sesión');
    }
    return data as { message: string; session_expires_at?: string };
}

export async function changePassword(
    url: string,
    current_password: string,
    new_password: string
) {
    const res = await authFetch(`${url}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current_password, new_password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'No se pudo actualizar la contraseña');
    }
    return data as { message: string; session_expires_at?: string };
}

export async function deleteAccount(url: string, password: string) {
    const res = await authFetch(`${url}/auth/account`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'No se pudo eliminar la cuenta');
    }
    return data as { message: string };
}

// Workspaces
export async function createWorkspace(url: string, name: string, monthly_budget?: number) {
    const res = await authFetch(`${url}/workspaces/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, monthly_budget }),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al crear workspace');
    }
    return res.json();
}

export async function updateWorkspace(
    url: string,
    workspaceId: number,
    data: { name?: string; monthly_budget?: number }
) {
    const res = await authFetch(`${url}/workspaces/${workspaceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al actualizar workspace');
    }
    return res.json();
}

export async function deleteWorkspace(url: string, workspaceId: number) {
    const res = await authFetch(`${url}/workspaces/${workspaceId}`, {
        method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'Error al eliminar workspace');
    }
    return data as { message: string };
}

export async function getWorkspaceMembers(url: string, workspaceId: number) {
    const res = await authFetch(`${url}/workspaces/${workspaceId}/members/`);
    if (!res.ok) throw new Error('Error al obtener miembros');
    return res.json();
}

export async function addWorkspaceMember(
    url: string,
    workspaceId: number,
    email: string,
    role: string = 'member'
) {
    const res = await authFetch(`${url}/workspaces/${workspaceId}/members/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || 'Error al agregar miembro');
    }
    return res.json();
}

export async function removeWorkspaceMember(url: string, workspaceId: number, userId: number) {
    const res = await authFetch(`${url}/workspaces/${workspaceId}/members/${userId}`, {
        method: 'DELETE',
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al eliminar miembro');
    }
    return res.json();
}

export async function getWorkspaceInvitations(url: string, workspaceId: number) {
    const res = await authFetch(`${url}/workspaces/${workspaceId}/invitations`);
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al obtener invitaciones');
    }
    return res.json();
}

export async function resendWorkspaceInvitation(
    url: string,
    workspaceId: number,
    invitationId: number
) {
    const res = await authFetch(
        `${url}/workspaces/${workspaceId}/invitations/${invitationId}/resend`,
        { method: 'POST' }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'Error al reenviar invitación');
    }
    return data;
}

export async function cancelWorkspaceInvitation(
    url: string,
    workspaceId: number,
    invitationId: number
) {
    const res = await authFetch(
        `${url}/workspaces/${workspaceId}/invitations/${invitationId}`,
        { method: 'DELETE' }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.detail || 'Error al cancelar invitación');
    }
    return data;
}

// Categories
export async function createCategory(url: string, name: string, workspace_id: number) {
    const res = await authFetch(`${url}/categories/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, workspace_id }),
    });
    if (!res.ok) throw new Error('Error al crear categoría');
    return res.json();
}

export async function deleteCategory(url: string, categoryId: number) {
    const res = await authFetch(`${url}/categories/${categoryId}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Error al eliminar categoría');
    return res.json();
}

// Transactions
export async function createTransaction(url: string, data: unknown) {
    const res = await authFetch(`${url}/transactions/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error al crear transacción');
    return res.json();
}

export async function deleteTransaction(url: string, transactionId: number) {
    const res = await authFetch(`${url}/transactions/${transactionId}`, {
        method: 'DELETE',
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Error al eliminar transacción');
    }
    return res.json();
}

// Recurring Transactions
export async function getRecurringTransactions(url: string, workspaceId: number) {
    const res = await authFetch(`${url}/recurring/?workspace_id=${workspaceId}`);
    if (!res.ok) throw new Error('Error al obtener gastos recurrentes');
    return res.json();
}

export async function createRecurringTransaction(
    url: string,
    data: {
        name: string;
        amount: number;
        description?: string;
        day_of_month: number;
        workspace_id: number;
        category_id?: number | string | null;
    }
) {
    const res = await authFetch(`${url}/recurring/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error al crear gasto recurrente');
    return res.json();
}

export async function toggleRecurringTransaction(url: string, recurringId: number) {
    const res = await authFetch(`${url}/recurring/${recurringId}/toggle`, {
        method: 'PATCH',
    });
    if (!res.ok) throw new Error('Error al cambiar estado');
    return res.json();
}

export async function deleteRecurringTransaction(url: string, recurringId: number) {
    const res = await authFetch(`${url}/recurring/${recurringId}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Error al eliminar gasto recurrente');
    return res.json();
}

export async function generateRecurringForMonth(url: string, workspaceId: number) {
    const res = await authFetch(`${url}/recurring/generate-month?workspace_id=${workspaceId}`, {
        method: 'POST',
    });
    if (!res.ok) throw new Error('Error al generar transacciones');
    return res.json();
}

export async function generateSingleRecurring(url: string, recurringId: number) {
    const res = await authFetch(`${url}/recurring/generate-one/${recurringId}`, {
        method: 'POST',
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || 'Error al generar transacción');
    }
    return res.json();
}

export async function getRecurringStatus(url: string, workspaceId: number) {
    const res = await authFetch(`${url}/recurring/status?workspace_id=${workspaceId}`);
    if (!res.ok) throw new Error('Error al obtener estado');
    return res.json();
}

// Export
export async function exportTransactionsCSV(
    url: string,
    workspaceId: number,
    startDate?: string,
    endDate?: string
) {
    const params = new URLSearchParams({ workspace_id: String(workspaceId) });
    if (startDate) params.set('start_date', startDate);
    if (endDate) params.set('end_date', endDate);
    const endpoint = `${url}/transactions/export?${params.toString()}`;

    const res = await authFetch(endpoint);

    if (res.status === 403) {
        const error: CustomError = new Error('Premium required');
        error.status = 403;
        throw error;
    }

    if (!res.ok) throw new Error('Error al exportar datos');

    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `transacciones_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
}

// Reports
export async function getReportSummary(
    url: string,
    workspaceId: number,
    startDate?: string,
    endDate?: string
) {
    const params = new URLSearchParams({ workspace_id: String(workspaceId) });
    if (startDate) params.set('start_date', startDate);
    if (endDate) params.set('end_date', endDate);
    const endpoint = `${url}/reports/summary?${params.toString()}`;

    const res = await authFetch(endpoint);

    if (res.status === 403) {
        const error: CustomError = new Error('Premium required');
        error.status = 403;
        throw error;
    }

    if (!res.ok) throw new Error('Error al obtener resumen');
    return res.json();
}

export async function getMonthlyTrend(url: string, workspaceId: number, months: number = 6) {
    const params = new URLSearchParams({
        workspace_id: String(workspaceId),
        months: String(months),
    });
    const res = await authFetch(`${url}/reports/monthly-trend?${params.toString()}`);

    if (res.status === 403) {
        const error: CustomError = new Error('Premium required');
        error.status = 403;
        throw error;
    }

    if (!res.ok) throw new Error('Error al obtener tendencia');
    return res.json();
}

// Payments - Stripe
export async function createCheckoutSession(url: string) {
    const res = await authFetch(`${url}/payments/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || 'Error al crear sesión de pago');
    }
    return res.json();
}

export async function cancelSubscription(url: string) {
    const res = await authFetch(`${url}/payments/cancel-subscription`, {
        method: 'POST',
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || 'Error al cancelar suscripción');
    }
    return res.json();
}
