/* =========================================================
   planoPadrao — o plano alimentar do PDF, como dado

   Versão de 09/12/2026: cada opção é uma lista de itens com as
   kcal de cada um (os números entre parênteses do PDF). O texto e
   o total da opção saem dos itens, pela função `opcao`.

   Os ids das refeições e das opções são gravados em cada registro:
   não renomeie um id existente. Opção que saiu do plano leva o id
   junto; opção nova ganha id novo. Por isso há buracos na numeração
   (lanche-manha-3, jantar-6 e jantar-7 saíram).
   ========================================================= */

import { opcao, type Item, type Plano } from './cardapio'

const i = (nome: string, kcal: number): Item => ({ nome, kcal })

const AZEITE = i('azeite no preparo 1 col. sopa', 70)
const FOLHAS = i('salada de folhas à vontade', 15)
const CRUA = i('salada crua à vontade', 15)
const DOIS_OVOS = i('2 ovos mexidos', 145)

export const PLANO_PADRAO: Plano = {
  tetoKcal: 1800,
  faixaKcal: [1510, 1775],
  metaAguaMl: 3000,
  restricoes: ['sem açúcar', 'sem glúten', 'sem lactose', 'sem refrigerante', 'sem ultraprocessados'],
  intro:
    'Escolha uma opção por refeição: qualquer combinação fica entre 1.510 e 1.775 kcal. ' +
    'Os números entre parênteses são as calorias de cada item, para trocar a proteína ou o carboidrato entre opções. ' +
    'Pesos dos alimentos já prontos. Café da manhã, almoço e jantar contam 1 col. de sopa de azeite (~8 ml, 70 kcal) no preparo.',
  refeicoes: [
    {
      id: 'cafe',
      nome: 'Café da manhã',
      horario: '07:00',
      opcoes: [
        opcao('cafe-1', [i('Cuscuz de milho 120 g', 135), DOIS_OVOS, i('tomate 50 g', 8), i('mamão 150 g', 60), AZEITE]),
        opcao('cafe-2', [
          i('Tapioca (60 g de goma)', 145),
          i('1 ovo', 75),
          i('peito de frango desfiado 50 g', 80),
          i('café sem açúcar', 0),
          i('1 laranja média', 55),
          AZEITE,
        ]),
        opcao('cafe-3', [i('Macaxeira cozida 120 g', 150), DOIS_OVOS, i('abacate 40 g', 40), i('melão 100 g', 30), AZEITE]),
        opcao('cafe-4', [DOIS_OVOS, i('batata-doce cozida 120 g', 90), i('1 banana média (90 g)', 90), AZEITE]),
        opcao('cafe-5', [
          i('Banana-da-terra cozida 120 g com canela', 150),
          i('2 ovos cozidos', 145),
          i('mamão 100 g', 40),
          AZEITE,
        ]),
      ],
    },
    {
      id: 'lanche-manha',
      nome: 'Lanche da manhã',
      horario: '10:00',
      opcoes: [
        opcao('lanche-manha-1', [i('1 maçã (~130 g)', 75), i('castanha de caju 15 g (≈ 8 unid.)', 85)]),
        opcao('lanche-manha-2', [i('1 banana média (90 g) amassada', 90), i('pasta de amendoim integral 15 g', 90)]),
        opcao('lanche-manha-4', [i('Mamão 200 g', 80), i('chia 10 g (1 col. sopa)', 50)]),
      ],
    },
    {
      id: 'almoco',
      nome: 'Almoço',
      horario: '12:30',
      opcoes: [
        opcao('almoco-1', [
          i('Arroz branco 100 g (4 col. sopa)', 130),
          i('feijão 100 g (1 concha)', 75),
          i('peito de frango grelhado 120 g', 190),
          FOLHAS,
          AZEITE,
        ]),
        opcao('almoco-2', [
          i('Carne de panela magra 100 g', 195),
          i('batata inglesa cozida 200 g', 105),
          i('feijão 100 g (1 concha)', 75),
          CRUA,
          AZEITE,
        ]),
        opcao('almoco-3', [i('Fígado acebolado 100 g', 225), i('purê de banana-da-terra 150 g', 190), CRUA, AZEITE]),
        opcao('almoco-4', [
          i('Arroz branco 80 g', 105),
          i('feijão 100 g (1 concha)', 75),
          i('pernil suíno desfiado 100 g', 260),
          FOLHAS,
          AZEITE,
        ]),
        opcao('almoco-5', [
          i('Macarrão sem glúten 120 g', 155),
          i('carne moída magra 100 g', 215),
          i('molho de tomate caseiro', 25),
          FOLHAS,
          AZEITE,
        ]),
        opcao('almoco-6', [i('Sobrecoxa assada sem pele 100 g', 230), i('batata inglesa assada 200 g', 170), CRUA, AZEITE]),
        opcao('almoco-7', [i('Filé de tilápia grelhado 150 g', 190), i('purê de banana-da-terra 150 g', 190), FOLHAS, AZEITE]),
        opcao('almoco-8', [
          i('Escondidinho: purê de banana-da-terra 150 g', 190),
          i('carne moída magra 100 g', 215),
          CRUA,
          AZEITE,
        ]),
      ],
    },
    {
      id: 'lanche-tarde',
      nome: 'Lanche da tarde',
      horario: '15:30',
      opcoes: [
        opcao('lanche-tarde-1', [i('Tapioca pequena (40 g de goma)', 95), i('1 ovo', 75)]),
        opcao('lanche-tarde-3', [i('Banana-da-terra cozida 100 g com canela', 125)]),
        opcao('lanche-tarde-5', [i('1 maçã', 75), i('pasta de amendoim integral 10 g', 60)]),
      ],
    },
    {
      id: 'jantar',
      nome: 'Jantar',
      horario: '19:00',
      opcoes: [
        opcao('jantar-1', [i('Peito de frango grelhado 120 g', 190), i('cará cozido 200 g', 155), FOLHAS, AZEITE]),
        opcao('jantar-2', [
          i('Filé de tilápia assado ou grelhado 150 g', 190),
          i('batata inglesa assada na airfryer 200 g', 170),
          CRUA,
          AZEITE,
        ]),
        opcao('jantar-3', [i('Sobrecoxa assada sem pele 100 g', 230), i('batata inglesa assada 150 g', 130), CRUA, AZEITE]),
        opcao('jantar-4', [i('Filé suíno grelhado 100 g', 210), i('cuscuz de milho 150 g', 170), FOLHAS, AZEITE]),
        opcao('jantar-5', [i('Omelete de 2 ovos', 145), i('cuscuz de milho 150 g', 170), CRUA, AZEITE]),
        opcao('jantar-8', [
          i('Escondidinho: purê de macaxeira 120 g (sem leite e sem manteiga)', 150),
          i('carne moída magra 100 g', 215),
          FOLHAS,
          AZEITE,
        ]),
      ],
    },
  ],
  pontos: [
    {
      titulo: 'Trocas',
      texto:
        'Ao combinar itens de opções diferentes, some os números entre parênteses. Para seguir no déficit, mantenha a refeição perto da faixa do cabeçalho.',
    },
    { titulo: 'Azeite', texto: '1 col. de sopa por refeição principal, já incluída nas calorias. Meça com a colher em vez de despejar direto da garrafa.' },
    { titulo: 'Medidas caseiras', texto: '1 col. sopa de arroz ≈ 25 g · 1 concha de feijão ≈ 100 g. Uma balança de cozinha ajuda nas primeiras semanas.' },
    { titulo: 'Livres', texto: 'Salada de folhas, tomate, pepino, café e chás sem açúcar, água à vontade.' },
    { titulo: 'Macarrão sem glúten', texto: 'Confira se o rótulo traz só farinha de arroz ou de milho, sem açúcar e sem aditivos.' },
    { titulo: 'Purês', texto: 'De banana-da-terra ou macaxeira, sempre sem leite e sem manteiga.' },
    { titulo: 'Peixe', texto: 'Filé de tilápia fresco ou congelado sem tempero, sem empanar.' },
    { titulo: 'Carnes', texto: 'Sobrecoxa sem pele, pernil sem a capa de gordura, carne moída e de panela magras.' },
    { titulo: 'Glúten escondido', texto: 'Temperos prontos, caldos em cubo, shoyu e embutidos costumam ter. Use alho, cebola, cheiro-verde, cominho, colorau e limão.' },
    { titulo: 'Cálcio', texto: 'Sem laticínios e com poucas verduras escuras, vale perguntar ao nutricionista se precisa de ajuste.' },
    { titulo: 'Saciedade', texto: 'Mantenha a proteína em todas as refeições, ela segura a fome no déficit.' },
  ],
  rodape:
    'Horários e quantidades sugeridos como ponto de partida. Leve este plano à consulta para o nutricionista ajustar as porções ao seu peso, rotina e objetivo.',
}
