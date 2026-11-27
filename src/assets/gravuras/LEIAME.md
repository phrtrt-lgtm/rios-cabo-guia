# Gravuras do guia

Série única de ilustrações do guia, em estilo de impressão de jornal: azul-noite, terracota e turquesa sobre papel creme. Cada arquivo é um `.webp` de 800×600. O que cada lugar usa está em `src/data/gravuras.ts`.

## Dois tipos

- **Sobre foto real** (praias e pontos turísticos com foto livre no Wikimedia Commons): a foto foi redesenhada no estilo. O crédito do fotógrafo é obrigatório e fica em `FOTO_BASE`, em `gravuras.ts`. As fotos de origem estão em `src/assets/places/`, com a fonte em `credits.json`.
- **A partir de descrição** (comida, lojas e os lugares sem foto livre boa): são ilustrações de clima, não retratos do lugar ou do estabelecimento. Crédito: "Ilustração RIOS".

## Como fazer uma nova

Modelo usado: `google/nano-banana-2/edit` (Atlas Cloud), proporção 4:3, resolução 1k.

Sobre uma foto, com a foto como única imagem de entrada:

> Redraw this photo as an editorial newspaper travel illustration in hand-carved linocut / risograph print style. Keep the same real place, composition and landmarks recognizable. Remove foreground people, date stamps and watermarks. Strictly limited inks: deep navy #17334d for outlines, hatching and shadows; terracotta #DE5E32 as warm accent; one sea turquoise #2FA6A0 for water and foliage; warm cream paper #FAF8F5 for sky and highlights. Bold simplified shapes, carved hatching lines, light halftone grain. No text, no letters, no logos, no border. Artwork fills the whole image edge to edge.

A partir de descrição, com uma gravura pronta (por exemplo `forte-sao-mateus`) como imagem de referência:

> Use the reference image ONLY as a style guide: same hand-carved linocut / risograph newspaper illustration, same inks (navy #17334d lines and hatching, terracotta #DE5E32 accent, turquoise #2FA6A0, cream paper #FAF8F5), same line work and grain. Draw a completely different subject: **[descrição em inglês]**. Do not include the building from the reference. No text, no letters, no brand names, no logos, no border. Artwork fills the whole image edge to edge.

Fotos com banhistas em primeiro plano costumam ser recusadas pelo filtro do modelo. Nesse caso, faça a partir de descrição.

Depois: corte em 4:3, reduza para 800×600, salve em WebP (qualidade 68) nesta pasta com o nome do slug e aponte para ele em `gravuras.ts`.
