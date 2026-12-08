-- =========================================================
-- Rotinas — o programa de segunda a sábado (dez/2026)
--
-- Rode no SQL Editor do Supabase. Pode rodar de novo quando quiser:
-- ele reescreve as mesmas linhas em vez de criar outras.
--
-- O QUE ELE FAZ, E O QUE NÃO FAZ
--
-- Não apaga nada. `sessoes` tem `on delete cascade` em `rotinas`:
-- apagar uma rotina levaria junto TODO o histórico de treino dela.
-- Por isso ele reaproveita as linhas que já existem, pela ordem de
-- id (a mesma ordem de que o app tira as letras A, B, C...), e só
-- insere linha nova se faltar.
--
-- Efeito colateral honesto: as sessões antigas continuam apontando
-- para as mesmas linhas, então um treino de semana passada passa a
-- aparecer com o nome novo. É o que "troquei de programa" significa
-- neste app — o histórico de carga continua lá, por exercício.
--
-- Os ids de exercício são preservados quando o NOME bate com o que
-- já estava na rotina. Onde o nome mudou, o registro antigo não se
-- perde: continua no histórico e sai no CSV marcado como removido.
--
-- Depois de rodar: segunda=A, terça=B, quarta=C, quinta=D, sexta=E,
-- sábado=F (opcional). O app escolhe o treino pelo dia da semana;
-- domingo aparece como descanso.
-- =========================================================

do $$
declare
  u         uuid;
  p         record;
  id_atual  bigint;
  antigos   jsonb;
  novos     jsonb;
begin
  -- troque o e-mail aqui se a conta for outra
  select id into u
    from auth.users
   where lower(email) = lower('rinellyvasconcelos@gmail.com');

  if u is null then
    raise exception 'Não encontrei esse usuário em auth.users. Confira o e-mail na linha acima.';
  end if;

  for p in
    select *
      from (values

        (1, 'Segunda', 'Inferiores A — quadríceps e glúteos', $j$[
          {"id": "agachamento-livre-smith", "nome": "Agachamento livre ou Smith", "categoria": "treino", "seriesAlvo": "4 × 6–8", "descanso": "2–3 min", "observacao": "1 série leve de aquecimento antes; suba a carga toda semana"},
          {"id": "leg-press-45", "nome": "Leg press 45°", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "2 min", "observacao": "rest-pause na última (para 15 s e tira mais reps)"},
          {"id": "passada-andando", "nome": "Passada andando com halteres", "categoria": "treino", "seriesAlvo": "3 × 10 por perna", "descanso": "90 s"},
          {"id": "extensora-dropset", "nome": "Cadeira extensora", "categoria": "treino", "seriesAlvo": "3 × 12–15", "descanso": "60–90 s", "observacao": "+ 1 dropset na última"},
          {"id": "adutora", "nome": "Cadeira adutora", "categoria": "treino", "seriesAlvo": "3 × 15–20", "descanso": "60 s"},
          {"id": "panturrilha-em-pe", "nome": "Panturrilha em pé", "categoria": "treino", "seriesAlvo": "4 × 10–15", "descanso": "60 s"},
          {"id": "abd-infra-prancha", "nome": "Abdominal infra + prancha", "categoria": "treino", "seriesAlvo": "3 × 15 + 30–45 s", "observacao": "bi-set"},
          {"id": "cardio", "nome": "Cardio", "categoria": "cardio", "seriesAlvo": "15–20 min", "observacao": "leve: esteira inclinada ou elíptico"}
        ]$j$::jsonb),

        (2, 'Terça', 'Superiores A — costas, peito e braços', $j$[
          {"id": "puxada-alta-frente", "nome": "Puxada alta pela frente", "categoria": "treino", "seriesAlvo": "3 × 8–12", "descanso": "90 s"},
          {"id": "remada-baixa", "nome": "Remada baixa", "categoria": "treino", "seriesAlvo": "3 × 8–12", "descanso": "90 s"},
          {"id": "supino-maquina-elevacao", "nome": "Supino máquina + elevação lateral", "categoria": "treino", "seriesAlvo": "3 × 8–12", "descanso": "90–120 s", "observacao": "bi-set"},
          {"id": "rosca-direta-triceps-corda", "nome": "Rosca direta + tríceps corda", "categoria": "treino", "seriesAlvo": "3 × 10–15", "descanso": "60 s", "observacao": "bi-set"},
          {"id": "triceps-frances", "nome": "Tríceps francês com halter", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "60 s"},
          {"id": "abd-polia-prancha-lateral", "nome": "Abdominal na polia + prancha lateral", "categoria": "treino", "seriesAlvo": "3 × 12–15 + 30 s por lado", "observacao": "bi-set"},
          {"id": "cardio", "nome": "Cardio", "categoria": "cardio", "seriesAlvo": "20 min", "observacao": "intervalado: 5 min leve + 6× (1 min forte / 2 min leve)"}
        ]$j$::jsonb),

        (3, 'Quarta', 'Inferiores B — posteriores e glúteos', $j$[
          {"id": "stiff", "nome": "Stiff com barra ou halteres", "categoria": "treino", "seriesAlvo": "4 × 8–10", "descanso": "2–3 min", "observacao": "descida em 3 s"},
          {"id": "afundo-bulgaro", "nome": "Afundo búlgaro", "categoria": "treino", "seriesAlvo": "3 × 8–12 por perna", "descanso": "2 min"},
          {"id": "mesa-flexora", "nome": "Mesa flexora", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "90 s"},
          {"id": "extensao-quadril-cabo", "nome": "Extensão de quadril no cabo", "categoria": "treino", "seriesAlvo": "3 × 12–15 por perna", "descanso": "60 s"},
          {"id": "flexora-sentada", "nome": "Cadeira flexora sentada", "categoria": "treino", "seriesAlvo": "2 × 12–15", "descanso": "60 s", "observacao": "dropset na última"},
          {"id": "panturrilha-sentada", "nome": "Panturrilha sentada", "categoria": "treino", "seriesAlvo": "4 × 15–20", "descanso": "45 s"},
          {"id": "dead-bug-infra", "nome": "Dead bug + abdominal infra", "categoria": "treino", "seriesAlvo": "3 × 10 por lado + 15", "observacao": "bi-set"},
          {"id": "cardio", "nome": "Cardio", "categoria": "cardio", "seriesAlvo": "15–20 min", "observacao": "leve"}
        ]$j$::jsonb),

        (4, 'Quinta', 'Superiores B — costas, ombros, peito e braços', $j$[
          {"id": "remada-curvada-smith", "nome": "Remada curvada no smith", "categoria": "treino", "seriesAlvo": "3 × 8–12", "descanso": "90 s"},
          {"id": "puxada-pegada-neutra", "nome": "Puxada com pegada neutra", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "90 s"},
          {"id": "supino-inclinado-halteres", "nome": "Supino inclinado com halteres", "categoria": "treino", "seriesAlvo": "3 × 8–12", "descanso": "90–120 s"},
          {"id": "desenvolvimento-maquina", "nome": "Desenvolvimento na máquina", "categoria": "treino", "seriesAlvo": "3 × 8–12", "descanso": "90 s"},
          {"id": "face-pull", "nome": "Face pull", "categoria": "treino", "seriesAlvo": "2 × 12–20", "descanso": "60 s"},
          {"id": "rosca-martelo-triceps-polia", "nome": "Rosca martelo + tríceps na polia", "categoria": "treino", "seriesAlvo": "3 × 10–15", "descanso": "60 s", "observacao": "bi-set"},
          {"id": "abd-polia-pallof", "nome": "Abdominal na polia + Pallof press", "categoria": "treino", "seriesAlvo": "3 × 12–15 + 10 por lado", "observacao": "bi-set"},
          {"id": "cardio", "nome": "Cardio", "categoria": "cardio", "seriesAlvo": "25 min", "observacao": "contínuo, num ritmo em que ainda dá pra falar frases curtas"}
        ]$j$::jsonb),

        (5, 'Sexta', 'Inferiores C — glúteos e força', $j$[
          {"id": "levantamento-terra", "nome": "Levantamento terra", "categoria": "treino", "seriesAlvo": "4 × 6–8", "descanso": "2–3 min"},
          {"id": "hip-thrust", "nome": "Hip thrust", "categoria": "treino", "seriesAlvo": "4 × 8–12", "descanso": "2 min", "observacao": "pausa de 2 s no topo"},
          {"id": "agachamento-smith", "nome": "Agachamento no Smith", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "2 min", "observacao": "pés à frente, ênfase em glúteo"},
          {"id": "cadeira-extensora", "nome": "Cadeira extensora", "categoria": "treino", "seriesAlvo": "2 × 12–15", "descanso": "60–90 s", "observacao": "Drop set 25 - 20 - 15 kg"},
          {"id": "abdutora", "nome": "Cadeira abdutora", "categoria": "treino", "seriesAlvo": "3 × 15–20", "descanso": "60 s", "observacao": "na última, tronco inclinado à frente"},
          {"id": "prancha-remador", "nome": "Prancha + abdominal remador", "categoria": "treino", "seriesAlvo": "3 × 30–45 s + 15", "observacao": "bi-set"},
          {"id": "cardio", "nome": "Cardio", "categoria": "cardio", "seriesAlvo": "15 min", "observacao": "leve"}
        ]$j$::jsonb),

        (6, 'Sábado', 'Superiores C — braços, ombros e metabólico', $j$[
          {"id": "desenvolvimento-halteres", "nome": "Desenvolvimento com halteres", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "90 s"},
          {"id": "elevacao-lateral", "nome": "Elevação lateral", "categoria": "treino", "seriesAlvo": "4 × 12–15", "descanso": "45 s"},
          {"id": "rosca-alternada-triceps-testa", "nome": "Rosca alternada + tríceps testa", "categoria": "treino", "seriesAlvo": "3 × 10–12", "descanso": "60 s", "observacao": "bi-set"},
          {"id": "rosca-cabo-triceps-coice", "nome": "Rosca no cabo + tríceps coice", "categoria": "treino", "seriesAlvo": "3 × 12–15", "descanso": "45 s", "observacao": "bi-set"},
          {"id": "flexao-de-braco", "nome": "Flexão de braço", "categoria": "treino", "seriesAlvo": "3 × máximo", "descanso": "60 s", "observacao": "com joelho apoiado se precisar"},
          {"id": "circuito-metabolico", "nome": "Circuito metabólico", "categoria": "treino", "seriesAlvo": "4 voltas", "descanso": "60 s entre voltas", "observacao": "kettlebell swing 15 + corda naval 30 s + mountain climber 30 s"},
          {"id": "abd-infra-prancha", "nome": "Abdominal infra + prancha", "categoria": "treino", "seriesAlvo": "3 × 15 + 45 s", "observacao": "bi-set"},
          {"id": "cardio", "nome": "Cardio", "categoria": "cardio", "seriesAlvo": "20–30 min", "observacao": "contínuo"}
        ]$j$::jsonb)

      ) as t(ordem, dia_semana, nome, itens)
     order by ordem
  loop

    -- a n-ésima rotina que já existe, na mesma ordem de que saem as letras
    select id into id_atual
      from public.rotinas
     where user_id = u
     order by id
    offset p.ordem - 1
     limit 1;

    if id_atual is null then
      insert into public.rotinas (user_id, dia_semana, nome, exercicios)
      values (u, p.dia_semana, p.nome, p.itens);

    else
      select coalesce(exercicios, '[]'::jsonb)
        into antigos
        from public.rotinas
       where id = id_atual;

      -- mesmo nome de exercício = mesmo id de antes, pra não perder
      -- a carga já registrada naquele exercício
      select jsonb_agg(
               jsonb_strip_nulls(
                 jsonb_build_object(
                   'id', coalesce(
                           (select o->>'id'
                              from jsonb_array_elements(antigos) o
                             where lower(o->>'nome') = lower(i->>'nome')
                             limit 1),
                           i->>'id'),
                   'nome',       i->>'nome',
                   'categoria',  i->>'categoria',
                   'seriesAlvo', i->>'seriesAlvo',
                   'descanso',   i->>'descanso',
                   'observacao', i->>'observacao'
                 )
               )
               order by ord
             )
        into novos
        from jsonb_array_elements(p.itens) with ordinality as t(i, ord);

      -- rede de segurança: dois exercícios com o mesmo id na mesma
      -- rotina fariam um sobrescrever o registro do outro, porque
      -- `execucoes` é única por (sessao_id, exercicio_id)
      if (select count(distinct e->>'id') from jsonb_array_elements(novos) e)
         <> jsonb_array_length(novos) then
        raise exception 'Rotina "%": dois exercícios ficaram com o mesmo id. Nada foi gravado.', p.nome;
      end if;

      update public.rotinas
         set dia_semana = p.dia_semana,
             nome       = p.nome,
             exercicios = novos
       where id = id_atual;
    end if;

  end loop;
end $$;


-- Como ficou. Se aparecer alguma linha depois do sábado, é uma
-- rotina antiga que sobrou — ela foi deixada de pé de propósito,
-- porque apagar levaria o histórico junto.
select r.id,
       r.dia_semana,
       r.nome,
       jsonb_array_length(r.exercicios) as exercicios
  from public.rotinas r
  join auth.users u on u.id = r.user_id
 where lower(u.email) = lower('rinellyvasconcelos@gmail.com')
 order by r.id;
