# Documentação da API - Uniformes

Base URL: `http://localhost:5000`

## Endpoints

### 1. Raiz da API
**GET** `/`

Retorna informações básicas da API.

**Resposta:**
```json
{
  "message": "API de Personalização de Uniformes"
}
```

---

### 2. Upload de Imagem
**POST** `/api/upload`

Faz upload de uma imagem (logo) para o servidor.

**Request:**
- Content-Type: `multipart/form-data`
- Body: arquivo com a chave `image`

**Restrições:**
- Formatos aceitos: JPEG, JPG, PNG, GIF, SVG
- Tamanho máximo: 5MB

**Resposta (Sucesso):**
```json
{
  "success": true,
  "url": "http://localhost:5000/uploads/1234567890-logo.png",
  "filename": "1234567890-logo.png"
}
```

**Resposta (Erro):**
```json
{
  "error": "Nenhum arquivo enviado"
}
```

---

### 3. Listar Todos os Pedidos
**GET** `/api/orders`

Retorna todos os pedidos ordenados do mais recente para o mais antigo.

**Resposta:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "customerName": "João Silva",
    "customerEmail": "joao@email.com",
    "customerPhone": "(11) 98765-4321",
    "shirtModel": "basic",
    "colors": {
      "primary": "#FFFFFF",
      "secondary": "#000000",
      "accent": "#FF0000"
    },
    "customText": {
      "name": "SILVA",
      "number": "10"
    },
    "logoUrl": "",
    "designData": "{...}",
    "previewImage": "data:image/png;base64,...",
    "quantity": 2,
    "size": "M",
    "status": "pending",
    "totalPrice": 179.80,
    "createdAt": "2025-11-28T12:00:00.000Z"
  }
]
```

---

### 4. Buscar Pedido por ID
**GET** `/api/orders/:id`

Retorna um pedido específico.

**Parâmetros:**
- `id`: ID do pedido (MongoDB ObjectId)

**Resposta (Sucesso):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "customerName": "João Silva",
  ...
}
```

**Resposta (Erro - Não encontrado):**
```json
{
  "error": "Pedido não encontrado"
}
```

---

### 5. Criar Novo Pedido
**POST** `/api/orders`

Cria um novo pedido de uniforme personalizado.

**Request Body:**
```json
{
  "customerName": "João Silva",
  "customerEmail": "joao@email.com",
  "customerPhone": "(11) 98765-4321",
  "shirtModel": "basic",
  "colors": {
    "primary": "#FFFFFF",
    "secondary": "#000000",
    "accent": "#FF0000"
  },
  "customText": {
    "name": "SILVA",
    "number": "10"
  },
  "logoUrl": "",
  "designData": "{\"version\":\"5.3.0\",\"objects\":[...]}",
  "previewImage": "data:image/png;base64,iVBORw0KGg...",
  "quantity": 2,
  "size": "M",
  "totalPrice": 179.80
}
```

**Campos Obrigatórios:**
- `customerName` (String)
- `customerEmail` (String)
- `shirtModel` (String)
- `designData` (String - JSON do canvas)
- `previewImage` (String - Base64)

**Campos Opcionais:**
- `customerPhone` (String)
- `colors.primary` (String - padrão: "#FFFFFF")
- `colors.secondary` (String - padrão: "#000000")
- `colors.accent` (String - padrão: "#FF0000")
- `customText.name` (String - padrão: "")
- `customText.number` (String - padrão: "")
- `logoUrl` (String - padrão: "")
- `quantity` (Number - padrão: 1, min: 1)
- `size` (String - valores: PP, P, M, G, GG, XG - padrão: "M")
- `status` (String - valores: pending, processing, completed, cancelled - padrão: "pending")
- `totalPrice` (Number - padrão: 0)

**Resposta (Sucesso):**
```json
{
  "success": true,
  "message": "Pedido criado com sucesso!",
  "order": {
    "_id": "507f1f77bcf86cd799439011",
    "customerName": "João Silva",
    ...
  }
}
```

**Resposta (Erro):**
```json
{
  "error": "Mensagem de erro"
}
```

---

### 6. Atualizar Pedido
**PUT** `/api/orders/:id`

Atualiza um pedido existente.

**Parâmetros:**
- `id`: ID do pedido (MongoDB ObjectId)

**Request Body:**
Mesmos campos do POST, todos opcionais. Apenas os campos enviados serão atualizados.

**Exemplo - Atualizar apenas o status:**
```json
{
  "status": "processing"
}
```

**Resposta (Sucesso):**
```json
{
  "success": true,
  "message": "Pedido atualizado com sucesso!",
  "order": {
    "_id": "507f1f77bcf86cd799439011",
    ...
  }
}
```

**Resposta (Erro - Não encontrado):**
```json
{
  "error": "Pedido não encontrado"
}
```

---

### 7. Deletar Pedido
**DELETE** `/api/orders/:id`

Remove um pedido do banco de dados.

**Parâmetros:**
- `id`: ID do pedido (MongoDB ObjectId)

**Resposta (Sucesso):**
```json
{
  "success": true,
  "message": "Pedido deletado com sucesso!"
}
```

**Resposta (Erro - Não encontrado):**
```json
{
  "error": "Pedido não encontrado"
}
```

---

## Códigos de Status HTTP

- `200` - OK (GET, PUT bem-sucedidos)
- `201` - Created (POST bem-sucedido)
- `400` - Bad Request (dados inválidos)
- `404` - Not Found (recurso não encontrado)
- `500` - Internal Server Error (erro no servidor)

---

## Exemplo de Uso com cURL

### Listar pedidos:
```bash
curl http://localhost:5000/api/orders
```

### Criar pedido:
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "João Silva",
    "customerEmail": "joao@email.com",
    "shirtModel": "basic",
    "designData": "{}",
    "previewImage": "data:image/png;base64,..."
  }'
```

### Upload de imagem:
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "image=@/caminho/para/logo.png"
```

### Atualizar status:
```bash
curl -X PUT http://localhost:5000/api/orders/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

### Deletar pedido:
```bash
curl -X DELETE http://localhost:5000/api/orders/507f1f77bcf86cd799439011
```

---

## Exemplo de Uso com JavaScript (Axios)

### Criar pedido:
```javascript
import axios from 'axios';

const orderData = {
  customerName: 'João Silva',
  customerEmail: 'joao@email.com',
  shirtModel: 'basic',
  colors: {
    primary: '#FFFFFF',
    secondary: '#000000',
    accent: '#FF0000'
  },
  designData: JSON.stringify(canvasData),
  previewImage: canvas.toDataURL('image/png'),
  size: 'M',
  quantity: 2,
  totalPrice: 179.80
};

const response = await axios.post('/api/orders', orderData);
console.log(response.data);
```

### Upload de logo:
```javascript
const formData = new FormData();
formData.append('image', fileInput.files[0]);

const response = await axios.post('/api/upload', formData);
console.log(response.data.url);
```

---

## Estrutura do Modelo de Dados (Order)

```javascript
{
  customerName: String (obrigatório),
  customerEmail: String (obrigatório),
  customerPhone: String,
  shirtModel: String (obrigatório),
  colors: {
    primary: String (padrão: '#FFFFFF'),
    secondary: String (padrão: '#000000'),
    accent: String (padrão: '#FF0000')
  },
  customText: {
    name: String (padrão: ''),
    number: String (padrão: '')
  },
  logoUrl: String (padrão: ''),
  designData: String (obrigatório - JSON stringified),
  previewImage: String (obrigatório - Base64),
  quantity: Number (padrão: 1, min: 1),
  size: String (enum: ['PP', 'P', 'M', 'G', 'GG', 'XG'], padrão: 'M'),
  status: String (enum: ['pending', 'processing', 'completed', 'cancelled'], padrão: 'pending'),
  totalPrice: Number (padrão: 0),
  createdAt: Date (gerado automaticamente)
}
```

---

## CORS

A API está configurada para aceitar requisições de qualquer origem (CORS habilitado).

## Upload de Arquivos

Os arquivos enviados são salvos na pasta `backend/uploads/` com o formato:
`{timestamp}-{nome-original.ext}`

Exemplo: `1701177600000-logo.png`

Os arquivos podem ser acessados em: `http://localhost:5000/uploads/{filename}`
