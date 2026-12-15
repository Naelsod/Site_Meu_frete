# Site Meu Frete

Site de divulgação de fretes e solicitação de orçamentos pelo WhatsApp.

## Trabalho em paralelo

- Mantenha a versão integrada na branch `main`.
- Use pastas separadas para Codex e Claude, cada uma com seu próprio clone ou worktree. Trocar de branch na mesma pasta afeta os dois assistentes.
- Antes de iniciar uma tarefa, execute `git fetch origin` e crie uma branch com `git switch -c codex/nome-da-tarefa origin/main` ou `git switch -c claude/nome-da-tarefa origin/main`.
- Combine quais arquivos cada assistente vai editar. Faça commits pequenos e envie a branch com `git push -u origin HEAD`.
- Abra um pull request para `main`, revise as alterações e teste o site antes de integrar.

Guarde credenciais fora do repositório. Não inclua dados de clientes nos arquivos de teste.
