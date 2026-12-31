# Gaylight Kombat

- **Antes de criar ou mudar qualquer personagem, golpe, fala, cena ou imagem, leia [docs/LORE.md](docs/LORE.md).** É a bíblia do jogo: tom, história, personagens, versões, medos, falas, rivalidades e regras de consistência.
- Se a bíblia e a folha original da personagem discordarem na aparência, vale a folha.
- O que já está pronto no jogo não é refeito sem o dono do projeto pedir. Encontrou diferença com a bíblia: aponte, não corrija por conta própria.
- Como rodar, testar e onde fica cada coisa: [README.md](README.md).

## Cena de especial (regra do dono do jogo)

Toda cena de especial, supremo e fatality tem que ser cinematográfica e em parallax. Na prática:

- Cenário em camadas separadas por distância (céu, fundo, meio, chão em tiras, objeto na frente da lente), nunca uma imagem só atrás. Usar a camada `mundo` (`src/cenas/palco3d.ts`).
- A câmera anda em todo plano, e os planos variam: aberto, close, de frente, seguindo a ação.
- Impacto com congelado, tremor e poeira. Trilha no tempo da cena.
- Uma piada por plano, que dá para entender sem ler.
- Modelo a seguir: `src/config/cenas/pangare.ts`.
- Quem cria ou refaz cena é o agente **cineasta** (`.claude/agents/cineasta.md`): estuda, decide item por item, gera as imagens com o máximo de desenhos por folha, monta e revisa quadro a quadro.
