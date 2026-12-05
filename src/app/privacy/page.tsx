"use client";

import Link from "next/link";
import { PublicNavbar } from "../components/PublicNavbar";
import { PublicFooter } from "../components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ShieldCheck, Mail, MapPin } from "lucide-react";

export default function PrivacyPage() {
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
              <Badge variant="mint" className="gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                LFPDPPP vigente (DOF 20-03-2025)
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-foreground">
                Aviso de Privacidad Integral
              </h1>
              <p className="text-sm text-muted-foreground">
                Última actualización: Diciembre 2026
              </p>
            </div>
          </div>

          <div className="space-y-6 text-sm sm:text-[15px] leading-relaxed text-foreground/90">
            {/* 1. Responsable */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                1. Identidad y Domicilio del Responsable
              </h2>
              <p>
                <strong className="font-semibold text-foreground">
                  Ismael Vargas Martínez
                </strong>{" "}
                (en lo sucesivo, <strong className="font-semibold text-foreground">&quot;PluraFinanzas&quot;</strong>{" "}
                o el <strong className="font-semibold text-foreground">&quot;Responsable&quot;</strong>),
                es responsable del tratamiento, uso y protección de sus datos personales, en cumplimiento con la{" "}
                <strong className="font-semibold text-foreground">
                  Ley Federal de Protección de Datos Personales en Posesión de los Particulares
                </strong>{" "}
                vigente (publicada en el Diario Oficial de la Federación el 20 de marzo de 2025 y sus reformas aplicables, en lo sucesivo la &quot;LFPDPPP&quot;).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-surface-elevated/60 border border-border/60 flex items-start gap-2.5 text-xs sm:text-sm">
                  <MapPin className="w-4 h-4 text-primary-teal dark:text-fresh-mint shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">Domicilio</p>
                    <p className="text-muted-foreground">
                      Apeninos 207A, Colonia Loma Bonita, C.P. 76118, Querétaro, Querétaro, México.
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-elevated/60 border border-border/60 flex items-start gap-2.5 text-xs sm:text-sm">
                  <Mail className="w-4 h-4 text-primary-teal dark:text-fresh-mint shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">Contacto y Derechos ARCO</p>
                    <a
                      href="mailto:contacto@plurafinanzas.com"
                      className="text-primary-teal dark:text-fresh-mint hover:underline font-medium"
                    >
                      contacto@plurafinanzas.com
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Datos recabados */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                2. Datos Personales que Recabamos
              </h2>
              <p className="text-muted-foreground">
                Para operar la plataforma web y sus integraciones opcionales, tratamos las siguientes categorías de datos:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                <li>
                  <strong className="text-foreground">Datos de identificación y contacto:</strong>{" "}
                  nombre de usuario, correo electrónico y contraseña (almacenada exclusivamente mediante cifrado irreversible <em>hash</em> con <code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">bcrypt</code>; nunca en texto plano).
                </li>
                <li>
                  <strong className="text-foreground">Datos patrimoniales y financieros (consentimiento expreso, Art. 7 LFPDPPP):</strong>{" "}
                  registros de transacciones y gastos (monto, descripción, fecha y categoría), categorías personalizadas, gastos fijos recurrentes, presupuestos mensuales y estructura de workspaces compartidos.
                </li>
                <li>
                  <strong className="text-foreground">Datos de integración opcional con Telegram:</strong>{" "}
                  identificador numérico de chat (<code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">chat_id</code>), nombre de usuario de Telegram y fecha de vinculación cuando usted decide enlazar su cuenta con <code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">@plurafinanzas_bot</code>.
                </li>
                <li>
                  <strong className="text-foreground">Imágenes de comprobantes y tickets (OCR opcional):</strong>{" "}
                  al enviar fotografías de tickets al Bot de Telegram, la imagen se procesa temporalmente mediante reconocimiento óptico de texto (OCR) para extraer conceptos y montos. PluraFinanzas{" "}
                  <strong className="text-foreground">no almacena permanentemente las fotografías de sus tickets</strong>.
                </li>
                <li>
                  <strong className="text-foreground">Datos de suscripción y facturación:</strong>{" "}
                  plan activo (Gratuito o Premium), estado de suscripción y fecha de renovación o término.{" "}
                  <strong className="text-foreground">PluraFinanzas no recaba ni almacena números de tarjeta ni códigos de seguridad</strong>; los pagos se procesan directamente a través de Stripe bajo estándares PCI-DSS.
                </li>
                <li>
                  <strong className="text-foreground">Datos técnicos y de sesión:</strong>{" "}
                  cookie estrictamente necesaria <code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">HttpOnly</code> para mantener su sesión segura, preferencia local de tema visual y métricas agregadas de rendimiento sin cookies publicitarias mediante Vercel Analytics.
                </li>
              </ul>

              <div className="p-4 rounded-xl bg-surface-elevated/60 border border-border/60 text-xs sm:text-sm text-muted-foreground">
                <strong className="text-foreground">Datos personales sensibles:</strong>{" "}
                PluraFinanzas <strong className="text-foreground">no solicita ni recaba datos personales sensibles</strong>{" "}
                (origen racial o étnico, estado de salud, información genética, creencias religiosas, filosóficas o morales, opiniones políticas o preferencia sexual, Art. 2 fr. VI LFPDPPP). Le pedimos abstenerse de incluir datos sensibles en descripciones de gastos o fotografías de tickets.
              </div>
            </section>

            {/* 3. Finalidades */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                3. Finalidades del Tratamiento
              </h2>
              <p className="font-semibold text-foreground text-sm">
                Finalidades primarias (necesarias para prestar el servicio):
              </p>
              <ol className="list-decimal pl-5 space-y-1.5 text-muted-foreground">
                <li>Crear, autenticar y administrar su cuenta de usuario y sesiones seguras.</li>
                <li>Operar workspaces personales y colaborativos, presupuestos, categorías, gastos fijos y reportes financieros.</li>
                <li>Procesar mensajes de texto y fotografías de tickets enviados voluntariamente al Bot de Telegram para registrar y categorizar sus gastos.</li>
                <li>Generar análisis estadísticos, proyecciones de presupuesto y sugerencias informativas sobre sus hábitos de gasto.</li>
                <li>Enviar correos electrónicos estrictamente transaccionales (recuperación de contraseña e invitaciones a workspaces).</li>
                <li>Gestionar el cobro, activación y cancelación de la suscripción al Plan Premium.</li>
                <li>Atender solicitudes de soporte técnico y el ejercicio de sus Derechos ARCO.</li>
              </ol>

              <p className="font-semibold text-foreground text-sm pt-2">
                Finalidades secundarias:
              </p>
              <p className="text-muted-foreground">
                PluraFinanzas <strong className="text-foreground">no trata sus datos personales para finalidades secundarias</strong>{" "}
                de mercadotecnia, publicidad ni prospección comercial de terceros. Si en el futuro se incorporaran finalidades distintas, recabaremos previamente su consentimiento conforme al artículo 11 de la LFPDPPP.
              </p>
            </section>

            {/* 4. Consentimiento expreso */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                4. Consentimiento Expreso sobre Datos Patrimoniales y Financieros
              </h2>
              <p className="text-muted-foreground">
                Conforme al artículo 7 de la LFPDPPP, el tratamiento de sus datos patrimoniales y financieros requiere su{" "}
                <strong className="text-foreground">consentimiento expreso</strong>, el cual se otorga de manera electrónica e inequívoca al marcar la casilla correspondiente al registrarse en la plataforma.
              </p>
            </section>

            {/* 5. Proveedores y Transferencias */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                5. Encargados del Tratamiento y Transferencias de Datos
              </h2>
              <p className="font-semibold text-foreground">
                PluraFinanzas nunca vende, renta ni comercializa sus datos personales.
              </p>
              <p className="text-muted-foreground">
                Para operar la plataforma utilizamos proveedores tecnológicos que actúan como encargados del tratamiento (Art. 2 fr. XII) o receptores necesarios para cumplir la relación jurídica con usted (Art. 36 fr. IV y VII de la LFPDPPP):
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
                <li><strong className="text-foreground">Stripe:</strong> procesamiento de pagos y gestión de suscripciones Premium.</li>
                <li><strong className="text-foreground">Telegram:</strong> canal de mensajería para registro opcional de gastos al vincular el bot.</li>
                <li><strong className="text-foreground">Google Cloud Vision:</strong> procesamiento temporal OCR para lectura de tickets enviados al bot.</li>
                <li><strong className="text-foreground">Resend:</strong> entrega de correos transaccionales (recuperación de contraseña e invitaciones).</li>
                <li><strong className="text-foreground">Infraestructura en la nube y Vercel Analytics:</strong> alojamiento de la plataforma, base de datos y métricas técnicas agregadas.</li>
              </ul>
              <p className="text-muted-foreground">
                En workspaces colaborativos, los gastos registrados en un espacio compartido serán visibles únicamente para los miembros autorizados de ese workspace. Fuera de los supuestos previstos en el artículo 36 de la LFPDPPP (como orden judicial fundada y motivada), no realizaremos transferencias adicionales sin su consentimiento.
              </p>
            </section>

            {/* 6. Seguridad y vulneraciones */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                6. Medidas de Seguridad y Notificación de Vulneraciones
              </h2>
              <p className="text-muted-foreground">
                En cumplimiento de los artículos 18 y 20 de la LFPDPPP, implementamos medidas administrativas, técnicas y físicas para proteger sus datos contra daño, pérdida, alteración, destrucción o acceso no autorizado: comunicaciones cifradas mediante HTTPS/TLS, contraseñas protegidas con <code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">bcrypt</code>, cookies de sesión <code className="px-1 py-0.5 rounded bg-surface-elevated text-xs font-mono">HttpOnly</code>, control de acceso basado en roles y limitación de intentos (<em>rate limiting</em>).
              </p>
              <p className="text-muted-foreground">
                Conforme al artículo 19 de la LFPDPPP, si llegara a ocurrir una vulneración de seguridad que afecte de forma significativa sus derechos patrimoniales o morales, le será notificada de forma inmediata al correo registrado en su cuenta.
              </p>
            </section>

            {/* 7. Limitación y revocación */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                7. Opciones para Limitar el Uso y Revocación del Consentimiento
              </h2>
              <p className="text-muted-foreground">
                Usted puede limitar el uso o divulgación de sus datos y revocar su consentimiento en cualquier momento (sin efectos retroactivos, Art. 7 LFPDPPP) mediante:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
                <li>Cancelación de su suscripción Premium desde la sección <strong className="text-foreground">Perfil</strong>.</li>
                <li>Eliminación directa de sus workspaces propios desde <strong className="text-foreground">Ajustes del Workspace → Zona de peligro</strong>.</li>
                <li>Eliminación directa y permanente de su cuenta desde <strong className="text-foreground">Perfil → Zona de peligro</strong>, o solicitándolo en <a href="mailto:contacto@plurafinanzas.com" className="text-primary-teal dark:text-fresh-mint hover:underline">contacto@plurafinanzas.com</a>.</li>
              </ul>
            </section>

            {/* 8. Derechos ARCO */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                8. Derechos ARCO y Autoridad Competente
              </h2>
              <p className="text-muted-foreground">
                Conforme a los artículos 21 a 34 de la LFPDPPP, usted o su representante legal pueden ejercer en cualquier momento sus derechos de{" "}
                <strong className="text-foreground">Acceso</strong> (incluyendo exportación CSV de sus transacciones),{" "}
                <strong className="text-foreground">Rectificación</strong>,{" "}
                <strong className="text-foreground">Cancelación</strong> (sujeta, en su caso, al periodo de bloqueo del Art. 24 y excepciones del Art. 25) y{" "}
                <strong className="text-foreground">Oposición</strong> (incluida oposición al tratamiento automatizado del Art. 26 fr. II).
              </p>
              <p className="text-muted-foreground">
                Para ejercerlos, envíe un correo a{" "}
                <a href="mailto:contacto@plurafinanzas.com" className="text-primary-teal dark:text-fresh-mint hover:underline font-semibold">
                  contacto@plurafinanzas.com
                </a>{" "}
                con el asunto &quot;Solicitud de Derechos ARCO&quot; adjuntando (Art. 28): (i) nombre completo y correo para notificaciones, (ii) copia de identificación oficial vigente (o documento de representación legal), (iii) descripción clara del derecho que desea ejercer y los datos involucrados, y (iv) en caso de rectificación, las modificaciones solicitadas y documentación soporte.
              </p>
              <p className="text-muted-foreground">
                <strong className="text-foreground">Plazos y gratuidad (Arts. 31 y 34):</strong>{" "}
                comunicaremos nuestra determinación en un plazo máximo de{" "}
                <strong className="text-foreground">20 días hábiles</strong> desde la recepción y, de resultar procedente, la haremos efectiva dentro de los{" "}
                <strong className="text-foreground">15 días hábiles</strong> siguientes. El ejercicio de los Derechos ARCO es gratuito.
              </p>
              <p className="text-muted-foreground">
                Si considera que su derecho a la protección de datos ha sido vulnerado, puede acudir ante la{" "}
                <strong className="text-foreground">
                  Secretaría Anticorrupción y Buen Gobierno
                </strong>{" "}
                (autoridad competente conforme a la LFPDPPP vigente).
              </p>
            </section>

            {/* 9. Cambios */}
            <section className="p-6 rounded-2xl border border-border bg-card shadow-xs space-y-3">
              <h2 className="text-lg font-display font-bold text-foreground">
                9. Cambios al Aviso de Privacidad
              </h2>
              <p className="text-muted-foreground">
                Cualquier modificación a este Aviso se publicará en{" "}
                <span className="font-medium text-foreground">
                  https://www.plurafinanzas.com/privacy
                </span>{" "}
                indicando la fecha de última actualización. En caso de cambios sustanciales en las finalidades o condiciones del tratamiento, le notificaremos adicionalmente al correo electrónico registrado en su cuenta.
              </p>
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
