/* =========================================================
   planoPadrao — o plano alimentar do PDF, como dado

   Enquanto não houver um plano salvo no banco (cardapio_plano),
   é este que o app mostra. Os ids das refeições e das opções são
   gravados em cada registro, então não renomeie um id existente:
   mude o texto à vontade, mas o id fica.
   ========================================================= */

import type { Plano } from './cardapio'

export const PLANO_PADRAO: Plano = {
  tetoKcal: 1800,
  faixaKcal: [1480, 1760],
  metaAguaMl: 3000,
  restricoes: ['sem açúcar', 'sem glúten', 'sem lactose', 'sem refrigerante', 'sem ultraprocessados'],
  intro:
    'Escolha uma opção por refeição: qualquer combinação fica entre 1.480 e 1.760 kcal. ' +
    'Café da manhã, almoço e jantar já contam 1 col. de sopa de azeite no preparo. ' +
    'Pesos dos alimentos já prontos (cozidos, assados, grelhados); valores aproximados da Tabela TACO.',
  refeicoes: [
    {
      id: 'cafe',
      nome: 'Café da manhã',
      horario: '07:00',
      opcoes: [
        { id: 'cafe-1', descricao: 'Cuscuz de milho 120 g + 2 ovos mexidos + tomate 50 g + mamão 150 g', kcal: 420 },
        { id: 'cafe-2', descricao: 'Tapioca (60 g de goma) com 1 ovo + peito de frango desfiado 50 g + café sem açúcar + 1 laranja média', kcal: 425 },
        { id: 'cafe-3', descricao: 'Macaxeira cozida 120 g + 2 ovos cozidos + abacate 40 g + melão 100 g', kcal: 430 },
        { id: 'cafe-4', descricao: '2 ovos (cozidos ou mexidos) + batata-doce cozida 120 g + 1 banana média (90 g)', kcal: 395 },
        { id: 'cafe-5', descricao: 'Banana-da-terra cozida 120 g com canela + 2 ovos cozidos + mamão 100 g', kcal: 405 },
      ],
    },
    {
      id: 'lanche-manha',
      nome: 'Lanche da manhã',
      horario: '10:00',
      opcoes: [
        { id: 'lanche-manha-1', descricao: '1 maçã (~130 g) + castanha de caju 15 g (≈ 8 unidades)', kcal: 160 },
        { id: 'lanche-manha-2', descricao: '1 banana média (90 g) amassada + pasta de amendoim integral 15 g', kcal: 175 },
        { id: 'lanche-manha-3', descricao: 'Abacaxi 150 g + castanha de caju 15 g', kcal: 155 },
        { id: 'lanche-manha-4', descricao: 'Mamão 200 g + chia 10 g (1 col. sopa)', kcal: 130 },
      ],
    },
    {
      id: 'almoco',
      nome: 'Almoço',
      horario: '12:30',
      opcoes: [
        { id: 'almoco-1', descricao: 'Arroz branco 100 g + feijão 100 g + peito de frango grelhado 120 g + salada de folhas', kcal: 480 },
        { id: 'almoco-2', descricao: 'Carne de panela magra 100 g com batata inglesa 200 g + feijão 100 g + salada crua', kcal: 460 },
        { id: 'almoco-3', descricao: 'Fígado acebolado 100 g + purê de banana-da-terra 150 g + salada crua', kcal: 500 },
        { id: 'almoco-4', descricao: 'Arroz branco 80 g + feijão 100 g + pernil suíno desfiado 100 g + salada de folhas', kcal: 525 },
        { id: 'almoco-5', descricao: 'Macarrão sem glúten 120 g + carne moída magra 100 g ao molho de tomate caseiro + salada', kcal: 480 },
        { id: 'almoco-6', descricao: 'Sobrecoxa assada sem pele 100 g + batata inglesa assada 250 g + salada crua', kcal: 450 },
        { id: 'almoco-7', descricao: 'Filé de tilápia grelhado 150 g + purê de banana-da-terra 150 g + salada de folhas', kcal: 465 },
        { id: 'almoco-8', descricao: 'Escondidinho: purê de banana-da-terra 150 g + carne moída magra 100 g + salada crua', kcal: 495 },
      ],
    },
    {
      id: 'lanche-tarde',
      nome: 'Lanche da tarde',
      horario: '15:30',
      opcoes: [
        { id: 'lanche-tarde-1', descricao: 'Tapioca pequena (40 g de goma) + 1 ovo', kcal: 170 },
        { id: 'lanche-tarde-2', descricao: '2 ovos cozidos + palitos de pepino e cenoura crua 100 g', kcal: 170 },
        { id: 'lanche-tarde-3', descricao: 'Banana-da-terra cozida 100 g com canela', kcal: 125 },
        { id: 'lanche-tarde-4', descricao: 'Pipoca sem óleo (25 g de milho) + 1 laranja', kcal: 155 },
        { id: 'lanche-tarde-5', descricao: '1 maçã + pasta de amendoim integral 10 g', kcal: 135 },
      ],
    },
    {
      id: 'jantar',
      nome: 'Jantar',
      horario: '19:00',
      opcoes: [
        { id: 'jantar-1', descricao: 'Peito de frango grelhado 120 g + batata inglesa cozida 200 g + salada de folhas', kcal: 380 },
        { id: 'jantar-2', descricao: 'Filé de tilápia assado ou grelhado 150 g + batata inglesa cozida 200 g + salada crua', kcal: 380 },
        { id: 'jantar-3', descricao: 'Sobrecoxa assada sem pele 100 g + batata inglesa assada 150 g + salada crua', kcal: 405 },
        { id: 'jantar-4', descricao: 'Filé suíno grelhado 100 g + batata inglesa cozida 150 g + salada de folhas', kcal: 375 },
        { id: 'jantar-5', descricao: 'Omelete de 2 ovos + cuscuz 150 g + salada crua', kcal: 400 },
        { id: 'jantar-6', descricao: 'Macarrão sem glúten 100 g + frango desfiado 100 g ao molho de tomate caseiro + salada', kcal: 395 },
        { id: 'jantar-7', descricao: 'Sopa de frango (~400 ml): frango 120 g + batata inglesa 250 g + tomate e cebola', kcal: 410 },
        { id: 'jantar-8', descricao: 'Escondidinho: purê de macaxeira 120 g (sem leite e sem manteiga) + carne moída magra 100 g + salada', kcal: 455 },
      ],
    },
  ],
  pontos: [
    { titulo: 'Azeite', texto: '1 col. de sopa por refeição principal, já incluída nas calorias. Meça com a colher em vez de despejar direto da garrafa.' },
    { titulo: 'Medidas caseiras', texto: '1 col. sopa de arroz ≈ 25 g · 1 concha de feijão ≈ 100 g. Uma balança de cozinha ajuda nas primeiras semanas.' },
    { titulo: 'Livres', texto: 'Salada de folhas, tomate, pepino, café e chás sem açúcar, água à vontade.' },
    { titulo: 'Macarrão sem glúten', texto: 'Confira se o rótulo traz só farinha de arroz ou de milho, sem açúcar e sem aditivos.' },
    { titulo: 'Purês', texto: 'De banana-da-terra, batata inglesa ou macaxeira, sempre sem leite e sem manteiga.' },
    { titulo: 'Peixe', texto: 'Filé de tilápia fresco ou congelado sem tempero, sem empanar.' },
    { titulo: 'Carnes', texto: 'Sobrecoxa sem pele, pernil sem a capa de gordura, carne moída e de panela magras.' },
    { titulo: 'Glúten escondido', texto: 'Temperos prontos, caldos em cubo, shoyu e embutidos costumam ter. Use alho, cebola, cheiro-verde, cominho, colorau e limão.' },
    { titulo: 'Cálcio', texto: 'Sem laticínios e com poucas verduras escuras, vale perguntar ao nutricionista se precisa de ajuste.' },
    { titulo: 'Saciedade', texto: 'Mantenha a proteína em todas as refeições, ela segura a fome no déficit.' },
  ],
  rodape:
    'Horários e quantidades sugeridos como ponto de partida. Leve este plano à consulta para o nutricionista ajustar as porções ao seu peso, rotina e objetivo.',
}
