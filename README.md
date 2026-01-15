# 🏢 Sistema de Reservas com Controle de Conflitos

## 📚 Sobre o Projeto

Sistema de reservas que resolve o **problema real de concorrência**: quando dois usuários tentam reservar o mesmo horário simultaneamente.

### O que você vai aprender:

- ✅ **Concorrência**: Como lidar com múltiplas requisições simultâneas
- ✅ **Transações de banco**: Garantir integridade dos dados
- ✅ **Validação robusta**: Backend que não confia no frontend
- ✅ **Lógica temporal**: Detectar conflitos de horários
- ✅ **Clean Code**: Código organizado e bem comentado

---

## 🎯 O Problema

```
Cenário:
- João tenta reservar a Sala A das 14h às 16h
- Maria tenta reservar a Sala A das 15h às 17h (AO MESMO TEMPO)

Problema: As reservas se sobrepõem!
Solução: O sistema deve aceitar apenas UMA e rejeitar a outra
```

---

## 🛠️ Tecnologias

- **Node.js** + **TypeScript**: Base do projeto
- **Fastify**: Framework web rápido e moderno
- **Drizzle ORM**: ORM type-safe para banco de dados
- **PostgreSQL**: Banco de dados relacional
- **Zod**: Validação de dados com tipos TypeScript
- **JWT**: Autenticação de usuários
- **Docker**: Para rodar PostgreSQL facilmente

---

## 📦 Estrutura do Projeto

```
src/
├── config/          # Configurações (database, env)
├── database/        # Schema e migrations do Drizzle
├── middlewares/     # Autenticação JWT
├── modules/
│   ├── auth/       # Login e registro
│   ├── resources/  # Salas, carros, campos (recursos reserváveis)
│   └── bookings/   # Sistema de reservas (CORE)
├── shared/         # Utilitários compartilhados
└── server.ts       # Entrada da aplicação
```

---

## 🚀 Como Rodar

### 1. Pré-requisitos

- Node.js 18+
- Docker (para PostgreSQL)

### 2. Instalação

```bash
# Clone o repositório
git clone <seu-repo>
cd booking-system

# Instale as dependências
npm install

# Inicie o banco de dados
docker-compose up -d

# Configure as variáveis de ambiente
cp .env.example .env

# Rode as migrations
npm run db:migrate

# Inicie o servidor
npm run dev
```

### 3. Testando

```bash
# Servidor rodando em http://localhost:3333

# 1. Registre um usuário
POST http://localhost:3333/auth/register
{
  "name": "João",
  "email": "joao@email.com",
  "password": "senha123"
}

# 2. Crie um recurso (sala)
POST http://localhost:3333/resources
{
  "name": "Sala de Reunião A",
  "type": "room"
}

# 3. Faça uma reserva
POST http://localhost:3333/bookings
{
  "resourceId": 1,
  "startTime": "2026-01-20T14:00:00Z",
  "endTime": "2026-01-20T16:00:00Z"
}
```

---

## 🧪 Testando Concorrência

Para simular o problema real de dois usuários reservando simultaneamente:

```bash
# Use o script de teste incluído
npm run test:concurrency

# Ou use ferramentas como Apache Bench:
ab -n 10 -c 10 -T 'application/json' \
  -p booking.json \
  http://localhost:3333/bookings
```

---

## 🔑 Conceitos Importantes

### 1. **Race Condition (Condição de Corrida)**

```
Problema sem proteção:

Tempo | Usuário A              | Usuário B
------|------------------------|------------------------
T1    | Verifica conflitos ✅  |
T2    |                        | Verifica conflitos ✅
T3    | Cria reserva           |
T4    |                        | Cria reserva
      
Resultado: DUAS reservas no mesmo horário! ❌
```

### 2. **Transações com Lock**

```typescript
// Nossa solução: SELECT FOR UPDATE
// Trava o registro até a transação terminar

await db.transaction(async (tx) => {
  // TRAVA a sala enquanto verifica
  const existing = await tx
    .select()
    .from(bookings)
    .where(...)
    .for('update'); // 🔒 LOCK!
    
  if (hasConflict(existing)) {
    throw new Error('Conflito!');
  }
  
  await tx.insert(bookings).values(...);
});
```

### 3. **Níveis de Isolamento**

```
READ UNCOMMITTED: Pode ler dados não confirmados (sujo)
READ COMMITTED:   Lê apenas dados confirmados
REPEATABLE READ:  Mesma leitura durante a transação
SERIALIZABLE:     Execução totalmente sequencial
```

Usamos **READ COMMITTED** + **SELECT FOR UPDATE** para performance e segurança.

### 4. **Detecção de Conflitos**

```typescript
// Duas reservas conflitam se:
// 1. Mesmo recurso
// 2. Horários se sobrepõem

function hasOverlap(booking1, booking2) {
  return booking1.start < booking2.end && 
         booking1.end > booking2.start;
}

Exemplo:
Reserva A: 14h - 16h
Reserva B: 15h - 17h
         
14h    15h    16h    17h
[------A------]
       [------B------]
       ⬆️ CONFLITO!
```

---

## 📁 Arquivos Principais

| Arquivo | O que faz |
|---------|-----------|
| `src/modules/bookings/service.ts` | ⭐ Lógica de detecção de conflitos |
| `src/modules/bookings/routes.ts` | Endpoints HTTP |
| `src/database/schema.ts` | Estrutura do banco de dados |
| `src/middlewares/auth.ts` | Validação JWT |

---

## 🎓 Desafios para Praticar

1. **Fácil**: Adicionar limite de duração máxima (ex: 4 horas)
2. **Médio**: Implementar reservas recorrentes (semanal)
3. **Difícil**: Sistema de fila de espera quando houver conflito
4. **Avançado**: Cache Redis para reduzir carga no banco

---

## 📖 Referências

- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Fastify Docs](https://www.fastify.io/)
- [Transações PostgreSQL](https://www.postgresql.org/docs/current/tutorial-transactions.html)
- [Database Locking](https://www.postgresql.org/docs/current/explicit-locking.html)

---

## 📝 Licença

MIT - Use à vontade para aprender!

---
# bora