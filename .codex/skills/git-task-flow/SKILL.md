---
name: git-task-flow
description: Conduz uma tarefa Git da abertura da branch à publicação da tag SemVer após o merge do PR em main, com integração prévia em release e confirmação do usuário. Use ao iniciar, finalizar ou retomar esse fluxo no repositório.
---

# Fluxo Git por tarefa

Ao retomar uma tarefa, identifique a branch, o último commit e os PRs existentes. Continue da etapa pendente. Os comandos abaixo assumem que o remoto do projeto se chama `origin`.

## Iniciar a tarefa

1. Confira o remoto e o estado da árvore de trabalho. Preserve alterações locais ao trocar de branch. Execute `git fetch origin` e localize `origin/main` e `origin/release`. Se uma delas faltar, informe qual precisa ser definida antes de prosseguir.
2. Faça pull das duas bases, cada uma na sua própria branch. Em `main`, execute `git pull --ff-only origin main`. Em `release`, execute `git pull --ff-only origin release`. Se a branch existir apenas no remoto, crie a local rastreando a correspondente. Se houver divergência ou commits exclusivamente locais em uma base, preserve-os e esclareça o destino deles antes de integrar.
3. Gere um nome no formato `tipo-palavra-palavra-palavra`. Use `feat` para funcionalidade, `bugfix` para correção e `hotfix` para correção urgente. Resuma a tarefa em exatamente três palavras além do prefixo, em minúsculas, sem acentos e separadas por hífens. Exemplo: `feat-adicionar-ordem-iniciativa`.
4. Crie a branch com `git switch -c <branch-da-tarefa> main`. O argumento final é essencial porque o último pull pode ter deixado `release` ativa.
5. Sempre que criar uma branch nova, execute a skill `nomear-chat` (`.codex/skills/nomear-chat/SKILL.md`) para nomear o chat da tarefa conforme as instruções dela.

## Integrar em release

1. Conclua e valide a tarefa, registre os commits e publique a branch com `git push -u origin <branch-da-tarefa>`. Guarde o SHA da ponta publicada.
2. Atualize `release` novamente com pull em fast-forward. Confira que a base local corresponde a `origin/release`, faça o merge da branch da tarefa em `release` e publique com `git push origin release`. Se a proteção da branch exigir PR, abra ou reutilize um PR da tarefa para `release` e aguarde o estado **merged**. Mantenha a branch da tarefa disponível para o PR seguinte.
3. Verifique a integração remota. Para um merge direto, faça fetch e confirme que `git merge-base --is-ancestor <sha-da-tarefa> origin/release` retorna zero. Para merge por PR, confira o destino, o SHA da tarefa integrado e o registro do merge no provedor, inclusive quando houver squash.
4. Após a integração em `release`, valide a versão integrada: compile a aplicação e execute os testes disponíveis e outras verificações apropriadas à mudança. Registre os comandos e resultados. Se houver falhas, corrija-as na branch da tarefa, integre a nova versão em `release` e repita a validação. Caso não existam testes automatizados, informe essa limitação e execute as verificações manuais viáveis. Não abra o PR para `main` enquanto a validação da versão integrada estiver pendente ou falhando.

## Aguardar confirmação e abrir o PR para main

Informe ao usuário a branch, o SHA integrado, o link do PR de release ou commit correspondente e os resultados da validação. Peça confirmação explícita do merge em `release` e pause aqui. A confirmação deve se referir à versão integrada.

Após a resposta afirmativa, confira se a ponta da branch da tarefa ainda corresponde ao SHA confirmado. Se houver novos commits, integre e confirme a nova versão primeiro. Confira o diff contra `origin/main` e abra ou reutilize o PR com **origem na branch da tarefa** e **destino em main**. Inclua o resumo da mudança, os testes realizados e a referência da integração em `release`. Entregue o link do PR aberto.

## Publicar a versão após o merge em main

1. Consulte o PR no provedor. Enquanto estiver aberto, aguarde o merge. Se for fechado sem merge, encerre o fluxo sem tag. Prossiga somente com destino `main` e estado **merged**. Obtenha do provedor o SHA resultante do merge, inclusive para squash ou rebase. Execute `git fetch origin --tags` e confirme com `git merge-base --is-ancestor <sha-do-merge> origin/main` que esse commit está na main remota.
2. Consulte as tags publicadas em `origin`. Considere apenas versões estáveis no formato `vMAJOR.MINOR.PATCH` e compare os três números numericamente. Se já houver uma versão publicada para o SHA do merge, informe-a e conclua. Se uma versão já tiver sido publicada para um commit posterior na main, sinalize a publicação fora de ordem antes de atribuir uma versão.
3. Para a primeira versão, use **`v0.0.0`**. Nas demais, parta da maior versão publicada no histórico do commit integrado e avalie o impacto das mudanças desde essa versão. Aplique o maior incremento pertinente:

   | Mudança | Incremento | Exemplo |
   | --- | --- | --- |
   | Correção de bug compatível | PATCH | `v0.0.0` → `v0.0.1` |
   | Nova funcionalidade compatível | MINOR, zerando PATCH | `v0.0.1` → `v0.1.0` |
   | Alteração incompatível | MAJOR, zerando MINOR e PATCH | `v0.1.0` → `v1.0.0` |

   Use o comportamento entregue para classificar a mudança. Se o impacto não estiver claro no diff ou no PR, esclareça o incremento antes de publicar.
4. Crie a tag anotada **no SHA do merge**, com uma descrição do que foi disponibilizado na versão, baseada nas mudanças desde a versão anterior. Por exemplo: `git tag -a <tag> <sha-do-merge> -m "Versão <tag>: <resumo>" -m "<descrição das mudanças disponibilizadas>"`. Se ela já existir localmente, confira o commit e a descrição antes de reutilizá-la. Publique apenas essa referência com `git push origin refs/tags/<tag>`.
5. Verifique a referência remota com `git ls-remote --tags origin "refs/tags/<tag>" "refs/tags/<tag>^{}"`. Para uma tag anotada, a linha com `^{}` deve apontar para o SHA do merge; confira também a descrição da tag publicada. Se houver colisão com outro commit, preserve a tag existente, atualize as referências e reavalie a versão. Informe a tag publicada, o SHA e o PR correspondente.
