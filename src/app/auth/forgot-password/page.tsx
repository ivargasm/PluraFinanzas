"use client";

import { useState } from "react";
import Link from "next/link";
import { forgot_password } from "../../lib/api";
import { useAuthStore } from "../../store/Store";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const { url } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (!email.trim()) {
            setError("Por favor, ingrese su correo electrónico.");
            return;
        }

        setIsLoading(true);
        try {
            const res = await forgot_password(url, email.trim());
            const result = await res.json();
            const successMsg =
                result.message ||
                "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.";
            setMessage(successMsg);
            toast.success("Solicitud enviada", { description: successMsg });
        } catch (err) {
            const errMsg =
                err instanceof Error ? err.message : "Error al enviar la solicitud.";
            setError(errMsg);
            toast.error("No se pudo enviar la solicitud", { description: errMsg });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
            <div className="w-full max-w-md">
                <Card className="w-full bg-white dark:bg-gray-800 shadow-lg">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                            ¿Olvidó su contraseña?
                        </CardTitle>
                        <CardDescription className="text-gray-500 dark:text-gray-400">
                            Ingrese su correo electrónico para recibir un enlace de restablecimiento
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            {message && (
                                <div className="p-3 rounded bg-green-100 dark:bg-green-950/60 text-green-800 dark:text-green-200 text-sm">
                                    {message}
                                </div>
                            )}
                            {error && (
                                <div className="p-3 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-sm">
                                    {error}
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
                                    Correo Electrónico
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="nombre@ejemplo.com"
                                        className="pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="mt-4 flex flex-col space-y-3">
                            <Button
                                type="submit"
                                className="w-full bg-gray-700 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-primary/90 text-white"
                                disabled={isLoading}
                            >
                                {isLoading ? "Enviando..." : "Enviar enlace de restablecimiento"}
                            </Button>
                            <Link
                                href="/auth/login"
                                className="text-sm text-primary hover:underline dark:text-blue-400"
                            >
                                Volver a iniciar sesión
                            </Link>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </div>
    );
}
