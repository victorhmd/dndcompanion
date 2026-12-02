---
name: git-task-flow
description: Conduz uma tarefa Git da abertura da branch até o PR para main, com integração em release e confirmação do usuário. Use ao iniciar, finalizar ou retomar esse fluxo no repositório.
---

# Fluxo Git por tarefa

Ao retomar uma tarefa, identifique a branch, o último commit e os PRs existentes. Continue da etapa pendente. Os comandos abaixo assumem que o remoto do projeto se chama `origin`.

## Iniciar a tarefa

1. Confira o remoto e o estado da árvore de trabalho. Preserve alterações locais ao trocar de branch. Execute `git fetch origin` e localize `origin/main` e `origin/release`. Se uma delas faltar, informe qual precisa ser definida antes de prosseguir.
2. Faça pull das duas bases, cada uma na sua própria branch. Em `main`, execute `git pull --ff-only origin main`. Em `release`, execute `git pull --ff-only origin release`. Se a branch existir apenas no remoto, crie a local rastreando a correspondente. Se houver divergência ou commits exclusivamente locais em uma base, preserve-os e esclareça o destino deles antes de integrar.
3. Gere um nome no formato `tipo-palavra-palavra-palavra`. Use `feat` para funcionalidade, `bugfix` para correção e `hotfix` para correção urgente. Resuma a tarefa em exatamente três palavras além do prefixo, em minúsculas, sem acentos e separadas por hífens. Exemplo: `feat-adicionar-ordem-iniciativa`.
4. Crie a branch com `git switch -c <branch-da-tarefa> main`. O argumento final é essencial porque o último pull pode ter deixado `release` ativa.

## Integrar em release

1. Conclua e valide a tarefa, registre os commits e publique a branch com `git push -u origin <branch-da-tarefa>`. Guarde o SHA da ponta publicada.
2. Atualize `release` novamente com pull em fast-forward. Confira que a base local corresponde a `origin/release`, faça o merge da branch da tarefa em `release` e publique com `git push origin release`. Se a proteção da branch exigir PR, abra ou reutilize um PR da tarefa para `release` e aguarde o estado **merged**. Mantenha a branch da tarefa disponível para o PR seguinte.
3. Verifique a integração remota. Para um merge direto, faça fetch e confirme que `git merge-base --is-ancestor <sha-da-tarefa> origin/release` retorna zero. Para merge por PR, confira o destino, o SHA da tarefa integrado e o registro do merge no provedor, inclusive quando houver squash.

## Aguardar confirmação e abrir o PR para main

Informe ao usuário a branch, o SHA integrado e o link do PR de release ou commit correspondente. Peça confirmação explícita do merge em `release` e pause aqui. A confirmação deve se referir à versão integrada.

Após a resposta afirmativa, confira se a ponta da branch da tarefa ainda corresponde ao SHA confirmado. Se houver novos commits, integre e confirme a nova versão primeiro. Confira o diff contra `origin/main` e abra ou reutilize o PR com **origem na branch da tarefa** e **destino em main**. Inclua o resumo da mudança, os testes realizados e a referência da integração em `release`. Entregue o link do PR aberto.
