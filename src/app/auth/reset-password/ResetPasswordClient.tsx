"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { reset_password } from "../../lib/api";
import { useAuthStore } from "../../store/Store";
import { EyeIcon, EyeOffIcon } from "lucide-react";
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

export default function ResetPasswordClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { url } = useAuthStore();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (!token) {
            setError("Enlace de restablecimiento inválido o incompleto.");
            return;
        }
        if (password.length < 8) {
            setError("La contraseña debe tener al menos 8 caracteres.");
            return;
        }
        if (password.length > 72) {
            setError("La contraseña no debe exceder 72 caracteres.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await reset_password(url, password, token);
            const result = await res.json();
            setMessage(result.message || "Contraseña restablecida correctamente.");
            toast.success("Contraseña restablecida correctamente");
            router.push("/auth/login");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Error al restablecer la contraseña."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
            <form onSubmit={handleSubmit} className="w-full max-w-md">
                <Card className="w-full shadow-lg bg-white dark:bg-gray-800">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-bold text-center text-gray-900 dark:text-white">
                            Restablecer contraseña
                        </CardTitle>
                        <CardDescription className="text-center text-gray-500 dark:text-gray-400">
                            Ingresa tu nueva contraseña para restablecer tu cuenta
                        </CardDescription>
                    </CardHeader>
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
                            <Label className="text-gray-700 dark:text-gray-300" htmlFor="password">
                                Nueva contraseña
                            </Label>
                            <div className="relative">
                                <Input
                                    className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 pr-10"
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Mínimo 8 caracteres"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOffIcon className="h-4 w-4 text-gray-500" />
                                    ) : (
                                        <EyeIcon className="h-4 w-4 text-gray-500" />
                                    )}
                                    <span className="sr-only">
                                        {showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    </span>
                                </Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label
                                className="text-gray-700 dark:text-gray-300"
                                htmlFor="confirmPassword"
                            >
                                Repetir contraseña
                            </Label>
                            <div className="relative">
                                <Input
                                    className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 pr-10"
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirma tu contraseña"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOffIcon className="h-4 w-4 text-gray-500" />
                                    ) : (
                                        <EyeIcon className="h-4 w-4 text-gray-500" />
                                    )}
                                    <span className="sr-only">
                                        {showConfirmPassword
                                            ? "Ocultar contraseña"
                                            : "Mostrar contraseña"}
                                    </span>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-3">
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-gray-700 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-primary/90 text-white"
                        >
                            {isSubmitting ? "Guardando..." : "Restablecer contraseña"}
                        </Button>
                        <Link
                            href="/auth/login"
                            className="text-sm text-primary hover:underline dark:text-blue-400"
                        >
                            Volver a iniciar sesión
                        </Link>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
