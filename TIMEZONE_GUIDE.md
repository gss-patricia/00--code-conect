# 🌍 Timezone - Guia Simplificado

## 🎯 Como Funciona

O timezone é detectado **automaticamente** de forma simples:

### **No Client:**

```javascript
// src/components/TimezoneDetector/index.jsx
// Detecta timezone do browser e salva em cookie
<TimezoneDetector />
```

**O que faz:**

1. Detecta: `Intl.DateTimeFormat().resolvedOptions().timeZone`
2. Salva em cookie: `user_timezone=America/Sao_Paulo`
3. Cookie válido por 1 ano

### **No Server:**

```javascript
// src/lib/eventLogger.js
// Usa timezone do servidor como fallback
_getServerTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
```

**Resultado:** Cada log inclui:

```json
{
  "timestamp": "2025-10-11T20:30:45.123Z",
  "timezone": {
    "server": "America/Sao_Paulo",
    "user": "America/Sao_Paulo"
  }
}
```

---

## 📊 Logs com Timezone

**Automático** - não precisa fazer nada! 🎉

```javascript
// O timezone é incluído automaticamente
eventLogger.logEvent(EVENT_STEPS.AUTH, EVENT_OPERATIONS.LOGIN_SUCCESS, userId);
```

**Output:**

```json
{
  "type": "EVENT",
  "step": "AUTH",
  "operation": "LOGIN_SUCCESS",
  "timestamp": "2025-10-11T20:30:45.123Z",
  "timezone": {
    "server": "America/Sao_Paulo",
    "user": "America/Sao_Paulo"
  },
  "userId": "550e8400..."
}
```

---

## 🔍 Analisar Logs por Região

### **Ver logs de usuários do Brasil:**

```bash
cat logs/combined.log | grep "America/Sao_Paulo"
```

### **Ver logs de usuários da Europa:**

```bash
cat logs/combined.log | grep "Europe/"
```

### **Ver diferenças server/client:**

```bash
cat logs/combined.log | jq 'select(.timezone.server != .timezone.user)'
```

---

## ✅ Checklist

- ✅ `<TimezoneDetector />` adicionado no LayoutProvider
- ✅ Cookie `user_timezone` salvo automaticamente
- ✅ `eventLogger` inclui timezone automaticamente
- ✅ Nada mais a fazer! 🎉

---

## 🎯 Resumo

**Simples:**

1. Client detecta → salva cookie
2. Server lê cookie ou usa fallback
3. Logs incluem timezone automaticamente

**Sem complexidade, sem configuração, funciona!** ✨
