# Projeto para estudos

## Cluster local com load balancer

Sobe duas instâncias de `next start` (`127.0.0.1:3001` e `127.0.0.1:3002`) atrás de um load balancer round robin em `http://localhost:3000`.

Defina `DATABASE_URL` como variável de ambiente antes de rodar. No PowerShell:

```powershell
$env:DATABASE_URL = "file:./dev.db"
```

No bash:

```bash
export DATABASE_URL=file:./dev.db
```

Na primeira vez, prepare o banco:

```bash
pnpm install
pnpm prisma generate --config prisma7.config.ts
pnpm prisma migrate deploy --config prisma7.config.ts
```

Depois gere o build e suba o cluster:

```bash
pnpm build
node scripts/cluster.mjs
```

`Ctrl+C` encerra o balancer e as duas instâncias.

### Comportamento

- O balancer consulta `GET /api/health` de cada instância a cada 2 segundos.
- Sem instância saudável, responde `503` com `Retry-After`.
- Se a conexão com uma instância falhar, ela sai da rotação. Só `GET` e `HEAD` são tentados de novo, uma única vez.
- Instância que demora mais de 30 segundos sem enviar dados resulta em `504`.
- O header `x-served-by` mostra a porta que atendeu.
- Instância encerrada não é reiniciada automaticamente.

## Testes

Testes do load balancer, sem precisar de build nem de banco:

```bash
node --test scripts/load-balancer.test.mjs
```
