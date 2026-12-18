---
name: nomear-chat
description: Nomeia ou renomeia conversas de tarefas usando o padrão de tipo e descrição em três palavras. Use quando o usuário solicitar um título para o chat.
---

# Nomear chat

Ao nomear ou renomear uma conversa de tarefa, use `[tipo] palavra_palavra_palavra`:

- `feat` para uma nova funcionalidade.
- `bugfix` para uma correção de erro.
- `hotfix` para uma correção urgente.

Escreva a descrição com exatamente três palavras minúsculas separadas por sublinhados, resumindo a tarefa. Coloque o tipo entre colchetes, sem `#`. Exemplos: `[feat] ajuste_botao_limpar`, `[bugfix] ordenação_lista_turnos`, `[hotfix] arrumando_prd_quebrado`.

Infira o tipo e a descrição pelo contexto; se não houver informação suficiente, peça esclarecimento. Quando o usuário pedir a renomeação e houver ferramenta para alterar o título, use-a. Se não houver, apresente o título sugerido. Um pedido para criar ou modificar esta skill não autoriza renomear outras conversas.
