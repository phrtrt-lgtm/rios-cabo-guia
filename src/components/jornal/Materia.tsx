import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Gravura } from "@/data/gravuras";

/**
 * Matéria: o cartão-base do jornal. Todo lugar do guia (praia, restaurante,
 * mercado, trilha, foto-spot, rota) é uma matéria: gravura com crédito,
 * chapéu, título, texto, fichas, dica de quem mora aqui e ações.
 */
export interface MateriaProps {
  imagem?: Gravura;
  alt?: string;
  chapeu?: ReactNode;
  /** Canto direito do topo (tempo até lá). */
  selo?: ReactNode;
  titulo: string;
  texto?: ReactNode;
  fichas?: ReactNode;
  linhas?: ReactNode;
  dica?: ReactNode;
  rotuloDica?: string;
  acoes?: ReactNode;
  /** Matéria de abertura do caderno: foto grande ao lado. */
  abre?: boolean;
  className?: string;
}

export const Materia = ({
  imagem,
  alt,
  chapeu,
  selo,
  titulo,
  texto,
  fichas,
  linhas,
  dica,
  rotuloDica = "Dica de quem mora aqui",
  acoes,
  abre,
  className,
}: MateriaProps) => (
  <article className={cn("materia", abre && "abre", className)}>
    {imagem && (
      <div className="materia-coluna-foto">
        <figure className="materia-foto">
          <img
            src={imagem.src}
            alt={alt ?? titulo}
            loading={abre ? "eager" : "lazy"}
            decoding="async"
            width={800}
            height={600}
          />
        </figure>
        <p className="materia-credito" title={imagem.credit}>{imagem.credit}</p>
      </div>
    )}
    <div className="materia-topo">
      {chapeu ? <span className="chapeu">{chapeu}</span> : <span />}
      {selo}
    </div>
    <h3 className="materia-titulo">{titulo}</h3>
    {texto && <p className="materia-texto">{texto}</p>}
    {fichas && <div className="materia-fichas">{fichas}</div>}
    {linhas && <ul className="materia-linhas">{linhas}</ul>}
    {dica && (
      <p className="materia-dica">
        <b>{rotuloDica}</b>
        {dica}
      </p>
    )}
    {acoes && <div className="materia-acoes">{acoes}</div>}
  </article>
);

/** Link "Como chegar" padrão das matérias. */
export const LinkMapa = ({ href, children = "Como chegar" }: { href: string; children?: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link-seta">
    {children}
    <span aria-hidden>→</span>
  </a>
);

export const mapaPorNome = (consulta: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
