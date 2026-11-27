import { Instagram, Home, Mail, Globe } from "lucide-react";
import riosLogo from "@/assets/rios-logo-mono.png";

// TODO: incluir o WhatsApp da RIOS aqui quando o número for confirmado
// (o guia antigo tinha um número de exemplo, 99999-9999).
const CONTATOS = [
  {
    href: "https://instagram.com/rioshospedagens",
    icon: Instagram,
    label: "Instagram",
    value: "@rioshospedagens",
  },
  {
    href: "https://rioshospedagens.com.br",
    icon: Globe,
    label: "Site",
    value: "rioshospedagens.com.br",
  },
  {
    href: "https://www.airbnb.com.br/users/profile/1465782997269992090",
    icon: Home,
    label: "Airbnb",
    value: "Nossos imóveis",
  },
  {
    href: "mailto:contato@rioshospedagens.com.br",
    icon: Mail,
    label: "E-mail",
    value: "contato@rioshospedagens.com.br",
  },
];

export const RiosFooter = () => {
  return (
    <footer className="rios-footer escuro">
      <div className="rios-footer-inner">
        <span className="chip vazado">RIOS Hospedagens</span>
        <h2 className="rios-footer-titulo">
          Precisou de algo? <em>Fala com a gente.</em>
        </h2>
        <p className="rios-footer-sub">
          Somos de Cabo Frio e respondemos rápido. Dúvida sobre o imóvel, uma indicação ou um
          imprevisto: é só chamar.
        </p>

        <div className="contact-grid">
          {CONTATOS.map(({ href, icon: Icon, label, value }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="contact-item"
            >
              <Icon className="icon" aria-hidden />
              <div className="min-w-0">
                <div className="label">{label}</div>
                <div className="value">{value}</div>
              </div>
            </a>
          ))}
        </div>

        <div className="rios-footer-base">
          <img src={riosLogo} alt="RIOS" className="h-4 w-auto logo-branco opacity-80" />
          <span>© {new Date().getFullYear()} RIOS Hospedagens · Cabo Frio, RJ</span>
        </div>
      </div>
    </footer>
  );
};
