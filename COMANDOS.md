# Guia Rápido - Comandos e Troubleshooting

## 🚀 Início Rápido

### Instalação Completa (Primeira vez)
```powershell
# Opção 1: Script PowerShell (Recomendado)
.\install.ps1

# Opção 2: Script Batch
.\install.bat

# Opção 3: Manual
cd backend; npm install; cd ..; cd frontend; npm install; cd ..
```

### Iniciar Aplicação
```powershell
# Opção 1: Script PowerShell (Recomendado)
.\start-dev.ps1

# Opção 2: Script Batch
.\start-dev.bat

# Opção 3: Manual (2 terminais)
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

---

## 📋 Comandos Backend

### Desenvolvimento
```powershell
cd backend
npm run dev          # Inicia com nodemon (auto-reload)
npm start            # Inicia sem auto-reload
```

### Instalação/Atualização
```powershell
npm install                    # Instala dependências
npm install <pacote>           # Adiciona novo pacote
npm install <pacote> --save-dev  # Adiciona pacote de dev
npm update                     # Atualiza pacotes
```

### Verificação
```powershell
npm list              # Lista pacotes instalados
npm outdated          # Mostra pacotes desatualizados
node --version        # Versão do Node.js
npm --version         # Versão do NPM
```

---

## 🎨 Comandos Frontend

### Desenvolvimento
```powershell
cd frontend
npm start            # Inicia dev server (porta 3000)
npm run build        # Build para produção
npm test             # Executa testes
```

### Build e Deploy
```powershell
npm run build        # Cria pasta build/
serve -s build       # Serve build localmente (requer: npm i -g serve)
```

---

## 🗄️ Comandos MongoDB

### MongoDB Local

#### Iniciar MongoDB
```powershell
# Windows
mongod

# Com caminho específico
mongod --dbpath C:\data\db

# Com porta específica
mongod --port 27017
```

#### Cliente MongoDB (mongo shell)
```powershell
mongo                           # Conecta ao MongoDB local
mongo "mongodb://localhost:27017"  # Conexão com URI
```

#### Comandos dentro do mongo shell
```javascript
show dbs                        // Lista bancos de dados
use uniformes                   // Seleciona banco 'uniformes'
show collections                // Lista coleções
db.orders.find()                // Lista todos os pedidos
db.orders.find().pretty()       // Lista formatado
db.orders.countDocuments()      // Conta documentos
db.orders.find({status: "pending"})  // Filtra por status
db.orders.deleteOne({_id: ObjectId("...")})  // Deleta um
db.orders.deleteMany({})        // Deleta todos (CUIDADO!)
db.orders.updateOne(
  {_id: ObjectId("...")},
  {$set: {status: "completed"}}
)  // Atualiza status
```

#### Backup e Restore
```powershell
# Backup
mongodump --db uniformes --out C:\backup

# Restore
mongorestore --db uniformes C:\backup\uniformes
```

### MongoDB Atlas (Cloud)

1. Acesse: https://cloud.mongodb.com/
2. Crie cluster gratuito
3. Crie usuário de banco de dados
4. Configure Network Access (0.0.0.0/0 para teste)
5. Copie connection string
6. Atualize `.env`:
```
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/uniformes?retryWrites=true&w=majority
```

---

## 🔧 Troubleshooting

### ❌ Problema: "Cannot find module 'express'"

**Causa:** Dependências não instaladas

**Solução:**
```powershell
cd backend
Remove-Item -Recurse -Force node_modules
npm install
```

---

### ❌ Problema: "Port 5000 already in use"

**Causa:** Porta 5000 ocupada

**Solução 1:** Matar processo
```powershell
# Encontrar processo
netstat -ano | findstr :5000

# Matar processo (substitua <PID>)
taskkill /PID <PID> /F
```

**Solução 2:** Mudar porta
```powershell
# Edite backend\.env
PORT=5001
```

---

### ❌ Problema: "Port 3000 already in use"

**Causa:** Porta 3000 ocupada

**Solução:**
```powershell
# O React perguntará se quer usar outra porta
# Digite 'Y' para aceitar porta 3001

# Ou mate o processo:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

### ❌ Problema: MongoDB não conecta

**Causa 1:** MongoDB não está rodando

**Solução:**
```powershell
# Inicie o MongoDB
mongod
```

**Causa 2:** String de conexão incorreta

**Solução:**
```powershell
# Verifique backend\.env
# Para local:
MONGODB_URI=mongodb://localhost:27017/uniformes

# Para Atlas:
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/uniformes
```

**Causa 3:** Firewall bloqueando

**Solução:**
- Adicione exceção no firewall para porta 27017
- No Atlas: configure Network Access

---

### ❌ Problema: Upload de imagem não funciona

**Causa:** Pasta uploads não existe

**Solução:**
```powershell
cd backend
New-Item -ItemType Directory -Path uploads -Force
```

---

### ❌ Problema: CORS error

**Causa:** Proxy não configurado ou backend não rodando

**Solução 1:** Verificar proxy em `frontend/package.json`:
```json
{
  "proxy": "http://localhost:5000"
}
```

**Solução 2:** Reiniciar frontend após alterar proxy
```powershell
# Parar frontend (Ctrl+C)
# Reiniciar
npm start
```

---

### ❌ Problema: Canvas não aparece

**Causa:** Fabric.js não carregado

**Solução:**
```powershell
cd frontend
npm install fabric
# Reinicie o servidor
```

---

### ❌ Problema: "Module not found" no React

**Causa:** Caminho de import incorreto

**Solução:**
```javascript
// ✅ Correto (caminho relativo)
import UniformCustomizer from './components/UniformCustomizer';

// ❌ Incorreto
import UniformCustomizer from 'components/UniformCustomizer';
```

---

### ❌ Problema: Banco de dados vazio após restart

**Causa:** MongoDB não persistindo dados

**Solução:**
```powershell
# Especifique caminho de dados
mongod --dbpath C:\data\db

# Ou crie a pasta padrão
New-Item -ItemType Directory -Path C:\data\db -Force
```

---

### ❌ Problema: Slow performance / App travando

**Causa:** Muitos objetos no canvas

**Solução 1:** Limitar objetos
```javascript
if (canvas.getObjects().length > 50) {
  alert('Limite de objetos atingido');
  return;
}
```

**Solução 2:** Otimizar renderização
```javascript
canvas.renderOnAddRemove = false;
// ... adicionar objetos
canvas.renderAll();
```

---

### ❌ Problema: Build do React falha

**Causa:** Warnings tratados como erros

**Solução temporária:**
```powershell
# Windows
$env:CI="false"; npm run build

# Adicione no package.json
"scripts": {
  "build": "CI=false react-scripts build"
}
```

---

## 🧹 Limpeza e Reset

### Limpar node_modules (ambos)
```powershell
# Backend
cd backend
Remove-Item -Recurse -Force node_modules
npm install

# Frontend
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
```

### Limpar cache do NPM
```powershell
npm cache clean --force
```

### Reset completo do banco de dados
```javascript
// No mongo shell
use uniformes
db.dropDatabase()  // CUIDADO: Remove TUDO
```

### Limpar builds
```powershell
cd frontend
Remove-Item -Recurse -Force build
```

---

## 📊 Monitoramento

### Ver logs do Backend
```powershell
cd backend
npm run dev
# Logs aparecem no console
```

### Ver logs do MongoDB
```powershell
# MongoDB shell
db.adminCommand({ getLog: "global" })
```

### Verificar uso de porta
```powershell
netstat -ano | findstr :5000   # Backend
netstat -ano | findstr :3000   # Frontend
netstat -ano | findstr :27017  # MongoDB
```

---

## 🔍 Debug

### Debug Node.js (Backend)
```powershell
# Adicione no package.json
"scripts": {
  "debug": "node --inspect server.js"
}

# Execute
npm run debug

# Abra Chrome: chrome://inspect
```

### Debug React (Frontend)
```javascript
// Adicione breakpoints no navegador (F12)
// Ou use console.log estrategicamente
console.log('Canvas:', canvas);
console.log('Objects:', canvas.getObjects());
```

---

## 📦 Variáveis de Ambiente

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/uniformes
NODE_ENV=development
```

### Frontend (.env.local) - Opcional
```env
REACT_APP_API_URL=http://localhost:5000
```

---

## 🧪 Testes Rápidos

### Testar API com PowerShell
```powershell
# GET - Listar pedidos
Invoke-RestMethod -Uri "http://localhost:5000/api/orders"

# POST - Criar pedido
$body = @{
  customerName = "Teste"
  customerEmail = "teste@email.com"
  shirtModel = "basic"
  designData = "{}"
  previewImage = "data:image/png;base64,test"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/orders" -Method Post -Body $body -ContentType "application/json"
```

### Testar conexão MongoDB
```powershell
# Tente conectar
mongo --eval "db.runCommand({ping: 1})"

# Se funcionar, verá: { ok: 1 }
```

---

## 🎯 Checklist de Verificação

Antes de reportar erro, verifique:

- [ ] Node.js instalado? (`node --version`)
- [ ] NPM instalado? (`npm --version`)
- [ ] MongoDB rodando? (`mongo --eval "db.version()"`)
- [ ] Dependências instaladas? (`npm list`)
- [ ] Arquivo .env configurado?
- [ ] Portas livres? (5000, 3000, 27017)
- [ ] Console do navegador (F12) sem erros?
- [ ] Console do terminal sem erros?

---

## 📞 Recursos Úteis

- **Node.js Docs:** https://nodejs.org/docs/
- **React Docs:** https://react.dev/
- **Fabric.js Docs:** http://fabricjs.com/docs/
- **MongoDB Docs:** https://docs.mongodb.com/
- **Express Docs:** https://expressjs.com/
- **Stack Overflow:** https://stackoverflow.com/

---

## 💬 Dicas Finais

1. **Sempre leia os erros completos** - não só a primeira linha
2. **Use Git** para versionar seu código
3. **Faça commits frequentes** com mensagens descritivas
4. **Teste localmente** antes de fazer deploy
5. **Documente** mudanças importantes
6. **Mantenha dependências atualizadas** (mas teste antes!)
7. **Use .gitignore** para não versionar node_modules e .env

---

Bons códigos! 💻✨
