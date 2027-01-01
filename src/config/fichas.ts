// A ficha da tela de escolha. Golpes na ordem: tres especiais, duas manas e o supremo.
// Cabe pouco: ate uns 55 caracteres por descricao.
export interface Ficha {
  frase: string;
  golpes: [string, string, string, string, string, string];
  fatality: string;
}

export const FICHAS: Record<string, Ficha> = {
  matilda: {
    frase: 'A xamã. Luta flutuando e já sabia que você vinha.',
    golpes: ['Sopra o rapé e sai um urso correndo.', 'Chama a mata e vem a rataiada. Pula!', 'Puxa ela por baixo da terra. Volta com um tatu.', 'Um golinho e ela encara o maior medo.', 'O rapé abre o olho que tudo vê. Atchim!', 'Vira um anjo de asas cheias de olhos.'],
    fatality: 'O CONSELHO DOS ANCESTRAIS',
  },
  velha: {
    frase: 'Parece que vai cair. Nunca cai. Nunca paga.',
    golpes: ['Joga o bobe. Ele bate e volta pro cabelo.', 'Cadeira de plástico. Sentou, entalou.', 'Tropeça de cabeça em você. O copo não derrama.', 'O bar capota e os móveis caem em você.', 'Some na fumaça, bate de todo lado e quebra a garrafa.', 'Vicia no jogo, vira o monstro e te joga na lua.'],
    fatality: 'PINGA CURTIDA',
  },
  papareli: {
    frase: 'Diva, politizada e certa de que você tá a fim.',
    golpes: ['Frasco que estoura em glitter.', 'A agenda gigante engole ela. Só em março.', 'Um estalo de leque e ela sai voando.', 'Pilates: estica, dá um nó e solta na parede.', 'Abre o terceiro olho: cada mundo, um tombo.', 'As ursas abraçam, jogam pro alto e tiram foto.'],
    fatality: 'A PALESTRA',
  },
  leo: {
    frase: 'De Nova Iguaçu. Te chama de lixo com carinho.',
    golpes: ['Pá! Perdeu, piranha.', 'O jogo dela trava no meio do golpe.', 'Tava debaixo da língua. Corta de perto.', 'Chama de lixo e o caminhão vem buscar.', 'Trem lotado, sem ar, direto pro calor.', 'Na laje, de coroa e balde: chuva em você.'],
    fatality: 'APAGAR LIXO',
  },
  pepe: {
    frase: 'Dois metrão de meme. Você não vai entender.',
    golpes: ['Cega e troca os lados do controle dela.', 'Joga a Niqui Miau, que gruda e arranha.', 'Calça 48. O chão sente.', 'Cresce até as nuvens. E não olha onde pisa.', 'O musical da bruxa. Você faz a árvore.', 'Laser na testa. A gata é do tamanho da cidade.'],
    fatality: 'ARTE NINJA: NOVELO MORTAL',
  },
  soriri: {
    frase: 'Pede desculpa antes, durante e depois de bater.',
    golpes: ['Leque de notas na cara. Fica com o troco.', 'Come, cura e ainda joga o pote.', 'Corta com o cartão black do pai.', 'Entende tudo errado e explode de raiva.', 'Compra um céu inteiro de cofres.', 'Chama a frota do 69. Cinco estrelas!'],
    fatality: 'CORRIDA SEM VOLTA',
  },
  augusto: {
    frase: 'De Mauá. Designer sem paciência, saca a caneta.',
    golpes: ['Sopra pó na cara dela. Ela luta às cegas.', 'Seleciona com o laço e arrasta ela até você.', 'Levanta uma parede que segura golpe. Chuta, ela cai na outra.', 'Duelo! Apareceu JÁ, aperta. Quem perde leva o sino.', 'Desenha um cavalo. O cavalo leva ela pra Mauá.', 'Ela vira a bola 8. O bar inteiro em silêncio.'],
    fatality: 'BOLA 8 NA CAÇAPA',
  },
};
