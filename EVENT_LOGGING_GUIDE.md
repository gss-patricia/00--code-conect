# 📊 Event Logging - Guia Completo

## 🎯 Objetivo

Sistema de logging estruturado para rastrear **eventos da aplicação** (usuário e sistema), permitindo análise de comportamento, debugging e auditoria.

> ⚡ **IMPORTANTE:** Todos os logs usam **fire-and-forget** (sem `await`) para não bloquear a execução.  
> Ver detalhes em [`FIRE_AND_FORGET_LOGGING.md`](./FIRE_AND_FORGET_LOGGING.md)

---

## 📝 O que é Logado?

### **Eventos Críticos Rastreados:**

#### 🔐 **AUTH (Autenticação)**

- ✅ LOGIN_SUCCESS - Login bem-sucedido
- ❌ LOGIN_FAILED - Tentativa de login falhou
- ✅ REGISTER_SUCCESS - Cadastro bem-sucedido
- ❌ REGISTER_FAILED - Cadastro falhou
- 🚪 LOGOUT - Usuário saiu

#### 👁️ **VIEW (Visualização)**

- 🏠 VIEW_HOME - Usuário visualizou a home page
- 📄 VIEW_POST_DETAILS - Usuário abriu detalhes de um post

#### 💬 **INTERACTION (Interações)**

- 💬 SUBMIT_COMMENT - Usuário enviou comentário
- 💬 SUBMIT_REPLY - Usuário respondeu comentário
- ❤️ LIKE_POST - Usuário curtiu post
- 🔍 SEARCH - Usuário fez busca

---

## 📊 Estrutura do Log

### **Formato JSON:**

```json
{
  "type": "EVENT",
  "level": "info",
  "step": "AUTH",
  "operation": "LOGIN_SUCCESS",
  "timestamp": "2025-10-11T20:30:45.123Z",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "timezone": {
    "server": "America/Sao_Paulo",
    "user": "America/Sao_Paulo"
  },
  "environment": "production",
  "sessionStarted": true
}
```

### **Campos Principais:**

| Campo         | Descrição                | Exemplo                       |
| ------------- | ------------------------ | ----------------------------- |
| `type`        | Tipo do log              | `EVENT`                       |
| `level`       | Nível de severidade      | `info`, `warn`, `error`       |
| `step`        | Etapa da jornada         | `AUTH`, `VIEW`, `INTERACTION` |
| `operation`   | Operação específica      | `LOGIN_SUCCESS`, `VIEW_HOME`  |
| `timestamp`   | Data/hora ISO 8601 (UTC) | `2025-10-11T20:30:45.123Z`    |
| `userId`      | ID do usuário            | UUID ou "anonymous"           |
| `timezone`    | Informações de timezone  | Ver seção abaixo              |
| `environment` | Ambiente                 | `development`, `production`   |

### **🌍 Timezone:**

Cada log contém informações de timezone do servidor e do usuário:

```json
"timezone": {
  "server": "America/Sao_Paulo",  // Timezone do servidor
  "user": "America/Sao_Paulo"     // Timezone do usuário
}
```

**Como o timezone do usuário é detectado:**

1. **User Metadata** (Supabase) - se disponível
2. **Cookie** (`user_timezone`) - detectado automaticamente pelo browser
3. **Headers** (`X-Timezone`, `CloudFront-Viewer-Time-Zone`) - se disponíveis
4. **Fallback** para o timezone do servidor

**Benefícios:**

- ✅ Timestamps sempre em UTC para consistência
- ✅ Timezone do usuário permite análise regional
- ✅ Facilita conversão de horários para análises
- ✅ Detecta discrepâncias de timezone entre server/client

---

## 🔍 Onde Ver os Logs?

### **1. Desenvolvimento Local:**

#### **Console:**

```bash
yarn dev
```

Os logs aparecem no terminal com formato JSON:

```json
{
  "type": "EVENT",
  "level": "info",
  "step": "VIEW",
  "operation": "VIEW_HOME",
  "userId": "user-123",
  "postsCount": 4
}
```

#### **Arquivos Winston:**

Logs também são salvos em:

```
/logs/combined.log  # Todos os logs
/logs/error.log     # Apenas errors
```

---

### **2. Produção (Vercel):**

#### **Vercel Dashboard:**

1. Acesse: [https://vercel.com](https://vercel.com)
2. Selecione seu projeto
3. Vá em **"Logs"** na sidebar
4. Filtros disponíveis:
   - **Source**: Runtime Logs
   - **Level**: Info, Warn, Error
   - **Time**: Últimas horas/dias

#### **Buscar Logs Específicos:**

Use a busca para filtrar:

```bash
# Todos os logs de jornada de usuário
EVENT

# Apenas logins
LOGIN_SUCCESS

# Erros de submissão de comentário
SUBMIT_COMMENT error

# Atividade de usuário específico
userId:"550e8400-e29b-41d4-a716-446655440000"
```

#### **Vercel CLI (Tempo Real):**

```bash
# Instalar Vercel CLI
npm i -g vercel

# Ver logs em tempo real
vercel logs --follow

# Filtrar por deployment
vercel logs <deployment-url>
```

---

## 📈 Níveis de Log

### **🟢 INFO - Operações Normais**

```javascript
eventLogger.logViewHome(userId, { page: 1 });
// Usuário visualizou página normalmente
```

### **🟡 WARN - Comportamento Anormal**

```javascript
eventLogger.logUserWarning(
  EVENT_STEPS.INTERACTION,
  USER_OPERATIONS.SUBMIT_COMMENT,
  userId,
  "Tentativa de spam detectada"
);
```

### **🔴 ERROR - Falhas Críticas**

```javascript
eventLogger.logSubmitComment(userId, postId, false, error);
// Falha ao enviar comentário
```

---

## 🛠️ Como Adicionar Novos Logs

### **1. Definir Nova Operação:**

```javascript
// src/lib/eventLogger.js
export const USER_OPERATIONS = {
  // ... existing operations
  NEW_OPERATION: "NEW_OPERATION", // ✅ Adicione aqui
};
```

### **2. Criar Helper (opcional):**

```javascript
// src/lib/eventLogger.js
async logNewOperation(userId, metadata = {}) {
  await this.logUserJourney(
    EVENT_STEPS.INTERACTION,
    USER_OPERATIONS.NEW_OPERATION,
    userId,
    metadata
  );
}
```

### **3. Usar no Código:**

```javascript
import { eventLogger } from "@/lib/eventLogger";

// Em uma server action ou componente
eventLogger.logNewOperation(user.id, {
  customField: "value",
});
```

---

## 📊 Exemplos de Logs por Fluxo

### **Fluxo Completo de Login:**

```json
// 1. Tentativa de login
{
  "type": "EVENT",
  "level": "info",
  "step": "AUTH",
  "operation": "LOGIN_SUCCESS",
  "userId": "user-123",
  "sessionStarted": true
}

// 2. Visualiza home
{
  "type": "EVENT",
  "level": "info",
  "step": "VIEW",
  "operation": "VIEW_HOME",
  "userId": "user-123",
  "page": 1,
  "postsCount": 4
}

// 3. Abre post
{
  "type": "EVENT",
  "level": "info",
  "step": "VIEW",
  "operation": "VIEW_POST_DETAILS",
  "userId": "user-123",
  "postId": 1,
  "postSlug": "construindo-spa-com-vuejs"
}

// 4. Envia comentário
{
  "type": "EVENT",
  "level": "info",
  "step": "INTERACTION",
  "operation": "SUBMIT_COMMENT",
  "userId": "user-123",
  "postId": 1,
  "commentCreated": true
}

// 5. Logout
{
  "type": "EVENT",
  "level": "info",
  "step": "AUTH",
  "operation": "LOGOUT",
  "userId": "user-123",
  "sessionEnded": true
}
```

---

## 🔒 Segurança e Privacidade

### **✅ O que é logado:**

- **User ID** (UUID do Supabase - não identificável)
- Operações realizadas (LOGIN_SUCCESS, VIEW_HOME, etc)
- Timestamps (ISO 8601)
- Metadados contextuais (postId, page, resultsCount, etc)
- Environment (development/production)

### **❌ O que NÃO é logado (PII - Personally Identifiable Information):**

- ❌ **Emails** - Dados pessoais
- ❌ **Nomes** - Dados pessoais
- ❌ **Senhas** - Óbvio!
- ❌ **Tokens de autenticação** - Segurança
- ❌ **Conteúdo de comentários** - Privacidade (apenas metadata)
- ❌ **IPs** - Dados pessoais (Vercel loga separadamente)
- ❌ **Telefones** - Dados pessoais
- ❌ **Endereços** - Dados pessoais
- ❌ **CPF/RG** - Dados pessoais

### **🔐 GDPR/LGPD Compliance:**

✅ **Apenas UUIDs anônimos** são logados
✅ **Nenhum dado pessoal identificável**
✅ **Logs podem ser compartilhados com segurança**
✅ **Auditoria sem comprometer privacidade**

---

## 📚 Análise de Logs

### **Perguntas que você pode responder:**

✅ **Quantos usuários fazem login por dia?**

```bash
grep "LOGIN_SUCCESS" logs/combined.log | wc -l
```

✅ **Qual é a taxa de conversão de registro?**

```bash
# Comparar REGISTER_SUCCESS vs REGISTER_FAILED
```

✅ **Quais posts são mais visualizados?**

```bash
grep "VIEW_POST_DETAILS" logs/combined.log | grep -o "postId\":[0-9]*" | sort | uniq -c
```

✅ **Onde os usuários estão tendo mais erros?**

```bash
grep "EVENT_ERROR" logs/error.log
```

---

## 🚀 Melhores Práticas

### **✅ DO:**

- ✅ Sempre logar operações críticas
- ✅ Incluir contexto relevante (postId, page, etc)
- ✅ Usar níveis de log apropriados
- ✅ Logar tanto sucesso quanto falha
- ✅ Manter logs estruturados (JSON)

### **❌ DON'T:**

- ❌ Logar senhas ou dados sensíveis
- ❌ Logar em excesso (performance)
- ❌ Usar `console.log` diretamente
- ❌ Logar dados pessoais sem necessidade
- ❌ Esquecer de tratar erros

---

## 🔧 Troubleshooting

### **Logs não aparecem no Vercel:**

1. Verifique se está usando `console.log/error/warn`
2. Logs aparecem apenas em **runtime**, não em build
3. Pode haver delay de alguns segundos

### **Logs muito verbosos:**

```javascript
// Desabilitar logs de debug em produção
if (process.env.NODE_ENV === "production") {
  // Não logar operações de debug
}
```

### **Formato não está JSON:**

- Winston já formata como JSON
- `console.log(JSON.stringify(...))` garante JSON no Vercel

---

## 📞 Suporte

Para dúvidas ou problemas com logging:

- Verifique os exemplos acima
- Consulte a documentação do Winston
- Check Vercel Logs documentation

---

**Documentação criada em:** 11/10/2025  
**Versão:** 1.0.0
