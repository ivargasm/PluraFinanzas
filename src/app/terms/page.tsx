"use client";

import Link from "next/link";
import { PublicNavbar } from "../components/PublicNavbar";
import { PublicFooter } from "../components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicNavbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-teal dark:text-fresh-mint hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al inicio
            </Link>

            <div className="space-y-2">
              <Badge variant="default" className="gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Condiciones de uso
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-foreground">
                Términos y Condiciones
              </h1>
              <p className="text-sm text-muted-foreground">
                Última actualización: Diciembre 2026
              </p>
            </div>
          </div>

          <div className="space-y-6 text-sm sm:text-[15px] leading-relaxed text-foreground/90">
            {/* 1 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                1. Aceptación de los Términos
              </h2>
              <p className="text-muted-foreground">
                Los presentes Términos y Condiciones regulan el acceso y uso de la plataforma web{" "}
                <strong className="text-foreground">PluraFinanzas</strong> (
                <span className="text-foreground">https://www.plurafinanzas.com</span>) y sus integraciones asociadas, operada por{" "}
                <strong className="text-foreground">Ismael Vargas Martínez</strong>. Al crear una cuenta o utilizar el servicio, usted declara ser mayor de 18 años y aceptar íntegramente estos Términos y nuestro{" "}
                <Link
                  href="/privacy"
                  className="text-primary-teal dark:text-fresh-mint hover:underline font-medium"
                >
                  Aviso de Privacidad
                </Link>
                .
              </p>
            </section>

            {/* 2 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                2. Descripción del Servicio
              </h2>
              <p className="text-muted-foreground">
                PluraFinanzas es una plataforma digital de control financiero personal y colaborativo que permite:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
                <li>Registrar y categorizar gastos en espacios de trabajo (<em>workspaces</em>) personales o compartidos.</li>
                <li>Configurar presupuestos mensuales (con seguimiento semanal y quincenal) y gastos fijos recurrentes.</li>
                <li>Consultar reportes históricos, exportar transacciones en CSV y recibir sugerencias automatizadas sobre hábitos de gasto (Plan Premium).</li>
                <li>Vincular opcionalmente el Bot de Telegram (<code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">@plurafinanzas_bot</code>) para captura rápida por texto y escaneo óptico (OCR) de tickets (Plan Premium).</li>
              </ul>
            </section>

            {/* 3 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                3. Cuenta de Usuario y Seguridad
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
                <li>Debe proporcionar información veraz y mantener la confidencialidad de sus credenciales de acceso.</li>
                <li>Cada cuenta es personal e intransferible y usted es responsable de la actividad realizada desde ella.</li>
                <li>
                  Si detecta un acceso no autorizado, deberá cambiar su contraseña de inmediato desde su Perfil y notificar a{" "}
                  <a
                    href="mailto:contacto@plurafinanzas.com"
                    className="text-primary-teal dark:text-fresh-mint hover:underline font-medium"
                  >
                    contacto@plurafinanzas.com
                  </a>
                  .
                </li>
              </ul>
            </section>

            {/* 4 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                4. Planes, Precios, Facturación y Cancelación
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>
                  <strong className="text-foreground">Plan Gratuito ($0 MXN/mes):</strong>{" "}
                  hasta 2 workspaces, hasta 2 miembros por workspace (incluyendo invitaciones pendientes), transacciones ilimitadas, categorías predeterminadas y personalizadas, presupuesto mensual y gastos fijos.
                </li>
                <li>
                  <strong className="text-foreground">Plan Premium ($100 MXN/mes):</strong>{" "}
                  workspaces y miembros ilimitados, Bot de Telegram con OCR de tickets, análisis y sugerencias de ahorro, reportes avanzados con tendencias de 6 meses y exportación a CSV.
                </li>
                <li>
                  <strong className="text-foreground">Modelo Híbrido en Workspaces Compartidos:</strong>{" "}
                  cuando el propietario (<em>owner</em>) de un workspace cuenta con Plan Premium activo, todos los miembros invitados a ese workspace disfrutan las funciones Premium dentro de dicho espacio sin costo adicional.
                </li>
                <li>
                  <strong className="text-foreground">Pagos y renovación:</strong>{" "}
                  los cobros se procesan mensualmente a través de <strong className="text-foreground">Stripe</strong> con renovación automática salvo cancelación previa.
                </li>
                <li>
                  <strong className="text-foreground">Cancelación de suscripción:</strong>{" "}
                  puede cancelar su Plan Premium en cualquier momento desde <strong className="text-foreground">Perfil</strong>. Conservará acceso a las funciones Premium hasta finalizar el período ya pagado y posteriormente volverá al Plan Gratuito sin perder su historial. Los cobros ya procesados no son reembolsables por fracciones de mes, salvo disposición legal en contrario.
                </li>
                <li>
                  <strong className="text-foreground">Actualización de tarifas:</strong>{" "}
                  cualquier cambio en el precio de suscripción será notificado con al menos 15 días de anticipación al siguiente ciclo de facturación.
                </li>
              </ul>
            </section>

            {/* 5 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                5. Workspaces Colaborativos y Roles
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
                <li>
                  <strong className="text-foreground">Propietario (owner):</strong>{" "}
                  administra el workspace, su presupuesto, miembros e invitaciones, puede editar o eliminar cualquier transacción del workspace y es el único autorizado para eliminar permanentemente el workspace.
                </li>
                <li>
                  <strong className="text-foreground">Administrador (admin):</strong>{" "}
                  puede gestionar miembros, invitaciones pendientes, ajustes del workspace y editar o eliminar transacciones del espacio.
                </li>
                <li>
                  <strong className="text-foreground">Miembro (member):</strong>{" "}
                  puede registrar gastos, consultar la información del workspace y editar o eliminar únicamente sus propios registros.
                </li>
                <li>
                  Al integrarse a un workspace compartido, acepta que las transacciones registradas en dicho espacio serán visibles para el resto de los miembros autorizados.
                </li>
              </ul>
            </section>

            {/* 6 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                6. Bot de Telegram, Escaneo OCR y Sugerencias Automatizadas
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>
                  <strong className="text-foreground">OCR de tickets:</strong>{" "}
                  la extracción automática de datos de fotografías depende de la calidad del comprobante y puede contener imprecisiones. Es responsabilidad del usuario verificar y, en su caso, corregir los registros generados.
                </li>
                <li>
                  <strong className="text-foreground">Carácter informativo:</strong>{" "}
                  las proyecciones de presupuesto, alertas y sugerencias generadas por la plataforma tienen fines estrictamente informativos y de organización personal;{" "}
                  <strong className="text-foreground">
                    no constituyen asesoría financiera, fiscal, contable ni legal profesional
                  </strong>
                  .
                </li>
              </ul>
            </section>

            {/* 7 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                7. Uso Aceptable
              </h2>
              <p className="text-muted-foreground">
                Queda prohibido utilizar PluraFinanzas para actividades ilícitas, intentar acceder sin autorización a cuentas o workspaces de terceros, realizar ingeniería inversa del código, enviar tráfico abusivo que afecte la disponibilidad del servicio o cargar contenido malicioso o que infrinja derechos de terceros. Podemos suspender o terminar cuentas que incumplan estas disposiciones.
              </p>
            </section>

            {/* 8 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                8. Eliminación de Workspaces y Cancelación de Cuenta
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>
                  <strong className="text-foreground">Eliminar Workspace:</strong>{" "}
                  el propietario puede eliminar un workspace desde <strong className="text-foreground">Ajustes del Workspace → Zona de peligro</strong>. Esta operación es permanente e irreversible y elimina todas las transacciones, categorías personalizadas, gastos fijos, invitaciones e insights del workspace.
                </li>
                <li>
                  <strong className="text-foreground">Eliminar Cuenta:</strong>{" "}
                  puede eliminar su cuenta directamente desde <strong className="text-foreground">Perfil → Zona de peligro</strong> (confirmando con su contraseña) o solicitándolo a{" "}
                  <a
                    href="mailto:contacto@plurafinanzas.com"
                    className="text-primary-teal dark:text-fresh-mint hover:underline font-medium"
                  >
                    contacto@plurafinanzas.com
                  </a>
                  . Al eliminar su cuenta se cancelará de inmediato cualquier suscripción activa en Stripe para evitar cobros futuros y se eliminarán permanentemente sus workspaces propios, datos de cuenta y registros personales. Le recomendamos exportar previamente un respaldo en CSV si desea conservar sus datos.
                </li>
              </ul>
            </section>

            {/* 9 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                9. Propiedad Intelectual y Limitación de Responsabilidad
              </h2>
              <p className="text-muted-foreground">
                La marca <strong className="text-foreground">PluraFinanzas</strong>, su código fuente, diseño, logotipos y software son propiedad exclusiva de{" "}
                <strong className="text-foreground">Ismael Vargas Martínez</strong>. Usted conserva en todo momento la titularidad sobre los datos financieros que registra.
              </p>
              <p className="text-muted-foreground">
                La plataforma se ofrece &quot;tal cual&quot; y &quot;según disponibilidad&quot;. No garantizamos operación ininterrumpida ni somos responsables por fallas atribuibles a servicios de terceros (Stripe, Telegram, proveedores de internet o nube) ni por decisiones financieras o fiscales tomadas por el usuario con base en la información mostrada.
              </p>
            </section>

            {/* 10 */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                10. Modificaciones, Ley Aplicable y Jurisdicción
              </h2>
              <p className="text-muted-foreground">
                Podemos actualizar estos Términos cuando se modifiquen las funcionalidades o disposiciones legales aplicables, publicando la versión vigente en{" "}
                <span className="font-medium text-foreground">
                  https://www.plurafinanzas.com/terms
                </span>
                .
              </p>
              <p className="text-muted-foreground">
                Estos Términos se rigen por las leyes vigentes de los{" "}
                <strong className="text-foreground">Estados Unidos Mexicanos</strong>. Para cualquier controversia derivada de su interpretación o cumplimiento, las partes se someten expresamente a la jurisdicción de los tribunales competentes de{" "}
                <strong className="text-foreground">
                  Querétaro, Querétaro, México
                </strong>
                , renunciando a cualquier otro fuero que pudiera corresponderles por razón de su domicilio presente o futuro.
              </p>
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
