# Exemplos de Uso - API de Uniformes

Este documento contém exemplos práticos de como usar a API.

---

## 1. Criar um Pedido Completo

### JavaScript (Frontend)
```javascript
import axios from 'axios';

const createOrder = async () => {
  // 1. Obter dados do canvas
  const canvas = fabricCanvas; // seu canvas Fabric.js
  const designData = JSON.stringify(canvas.toJSON(['customType']));
  const previewImage = canvas.toDataURL('image/png');

  // 2. Preparar dados do pedido
  const orderData = {
    customerName: 'João Silva',
    customerEmail: 'joao.silva@email.com',
    customerPhone: '(11) 98765-4321',
    shirtModel: 'basic',
    colors: {
      primary: '#FFFFFF',
      secondary: '#000000',
      accent: '#FF0000'
    },
    customText: {
      name: 'SILVA',
      number: '10'
    },
    logoUrl: 'http://localhost:5000/uploads/logo.png',
    designData: designData,
    previewImage: previewImage,
    quantity: 2,
    size: 'M',
    totalPrice: 179.80
  };

  // 3. Enviar pedido
  try {
    const response = await axios.post('/api/orders', orderData);
    console.log('✅ Pedido criado:', response.data);
    alert('Pedido realizado com sucesso!');
  } catch (error) {
    console.error('❌ Erro:', error.response?.data || error.message);
    alert('Erro ao criar pedido');
  }
};
```

---

## 2. Upload de Logo

### JavaScript (Frontend)
```javascript
const handleLogoUpload = async (fileInput) => {
  const file = fileInput.files[0];
  
  if (!file) {
    alert('Selecione um arquivo');
    return;
  }

  // Verificar tamanho (5MB max)
  if (file.size > 5 * 1024 * 1024) {
    alert('Arquivo muito grande! Máximo 5MB');
    return;
  }

  // Verificar tipo
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    alert('Tipo de arquivo não permitido!');
    return;
  }

  // Upload
  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await axios.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    console.log('✅ Upload realizado:', response.data.url);
    
    // Adicionar ao canvas
    fabric.Image.fromURL(response.data.url, (img) => {
      img.scale(0.2);
      img.set({ left: 100, top: 100 });
      canvas.add(img);
      canvas.renderAll();
    });
  } catch (error) {
    console.error('❌ Erro no upload:', error);
    alert('Erro ao fazer upload da imagem');
  }
};

// HTML
<input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e.target)} />
```

---

## 3. Listar e Filtrar Pedidos

### JavaScript (Frontend)
```javascript
const OrderManager = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all'); // all, pending, processing, completed

  // Buscar pedidos
  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filtrar pedidos
  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  return (
    <div>
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">Todos</option>
        <option value="pending">Pendentes</option>
        <option value="processing">Em Produção</option>
        <option value="completed">Concluídos</option>
      </select>

      {filteredOrders.map(order => (
        <div key={order._id}>
          <h3>{order.customerName}</h3>
          <p>Status: {order.status}</p>
          <p>Total: R$ {order.totalPrice.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
};
```

---

## 4. Atualizar Status do Pedido

### JavaScript (Frontend - Admin)
```javascript
const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const response = await axios.put(`/api/orders/${orderId}`, {
      status: newStatus
    });
    
    console.log('✅ Status atualizado:', response.data);
    
    // Atualizar lista
    fetchOrders();
    
    // Opcional: Enviar email para cliente
    // await sendStatusEmail(orderId, newStatus);
  } catch (error) {
    console.error('❌ Erro ao atualizar status:', error);
    alert('Erro ao atualizar status do pedido');
  }
};

// Uso
<select 
  value={order.status}
  onChange={(e) => updateOrderStatus(order._id, e.target.value)}
>
  <option value="pending">Pendente</option>
  <option value="processing">Em Produção</option>
  <option value="completed">Concluído</option>
  <option value="cancelled">Cancelado</option>
</select>
```

---

## 5. Salvar Design como Template

### JavaScript (Frontend)
```javascript
const saveDesignAsTemplate = async () => {
  const designData = {
    name: 'Uniforme Time A',
    description: 'Design oficial do Time A',
    shirtModel: shirtModel,
    colors: colors,
    customText: customText,
    canvasData: JSON.stringify(canvas.toJSON()),
    preview: canvas.toDataURL('image/png')
  };

  // Salvar no localStorage
  const templates = JSON.parse(localStorage.getItem('templates') || '[]');
  templates.push({
    id: Date.now(),
    ...designData,
    createdAt: new Date().toISOString()
  });
  localStorage.setItem('templates', JSON.stringify(templates));

  alert('Template salvo com sucesso!');
};

// Carregar template
const loadTemplate = (templateId) => {
  const templates = JSON.parse(localStorage.getItem('templates') || '[]');
  const template = templates.find(t => t.id === templateId);
  
  if (template) {
    setShirtModel(template.shirtModel);
    setColors(template.colors);
    setCustomText(template.customText);
    canvas.loadFromJSON(template.canvasData, () => {
      canvas.renderAll();
    });
  }
};
```

---

## 6. Adicionar Texto Curvo ao Canvas

### JavaScript (Frontend - Fabric.js)
```javascript
const addCurvedText = (text, radius = 100) => {
  const curvedText = new fabric.Text(text, {
    fontSize: 30,
    fill: colors.secondary,
    fontWeight: 'bold'
  });

  // Criar círculo invisível para seguir
  const circle = new fabric.Circle({
    radius: radius,
    fill: '',
    stroke: '',
    left: 250,
    top: 200
  });

  // Criar grupo
  const group = new fabric.Group([circle, curvedText], {
    left: 200,
    top: 150
  });

  canvas.add(group);
  canvas.renderAll();
};

// Uso
<button onClick={() => addCurvedText('CAMPEÕES 2025')}>
  Adicionar Texto Curvo
</button>
```

---

## 7. Exportar Múltiplos Formatos

### JavaScript (Frontend)
```javascript
const exportDesign = (format = 'png') => {
  let dataURL;
  
  switch(format) {
    case 'png':
      dataURL = canvas.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: 2 // 2x resolução
      });
      break;
      
    case 'jpg':
      dataURL = canvas.toDataURL({
        format: 'jpeg',
        quality: 0.9
      });
      break;
      
    case 'svg':
      const svg = canvas.toSVG();
      dataURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      break;
      
    case 'pdf':
      // Requer biblioteca adicional como jsPDF
      alert('Exportação para PDF requer configuração adicional');
      return;
  }

  // Download
  const link = document.createElement('a');
  link.download = `uniforme-${Date.now()}.${format}`;
  link.href = dataURL;
  link.click();
};

// Uso
<select onChange={(e) => exportDesign(e.target.value)}>
  <option value="">Exportar como...</option>
  <option value="png">PNG (alta qualidade)</option>
  <option value="jpg">JPG (menor tamanho)</option>
  <option value="svg">SVG (vetor)</option>
  <option value="pdf">PDF</option>
</select>
```

---

## 8. Validação de Formulário

### JavaScript (Frontend)
```javascript
const validateOrder = (data) => {
  const errors = [];

  // Validar nome
  if (!data.customerName || data.customerName.trim().length < 3) {
    errors.push('Nome deve ter pelo menos 3 caracteres');
  }

  // Validar email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.customerEmail || !emailRegex.test(data.customerEmail)) {
    errors.push('Email inválido');
  }

  // Validar telefone (opcional, mas se preenchido deve ser válido)
  if (data.customerPhone) {
    const phoneRegex = /^\(\d{2}\)\s?\d{4,5}-\d{4}$/;
    if (!phoneRegex.test(data.customerPhone)) {
      errors.push('Telefone inválido. Use formato: (11) 98765-4321');
    }
  }

  // Validar quantidade
  if (data.quantity < 1 || data.quantity > 100) {
    errors.push('Quantidade deve ser entre 1 e 100');
  }

  // Validar design (deve ter pelo menos um objeto no canvas)
  const canvasObjects = canvas.getObjects();
  if (canvasObjects.length === 0) {
    errors.push('Adicione pelo menos um elemento ao design');
  }

  return errors;
};

// Uso no submit
const handleSubmit = async () => {
  const errors = validateOrder(orderData);
  
  if (errors.length > 0) {
    alert('Erros encontrados:\n' + errors.join('\n'));
    return;
  }

  // Prosseguir com envio
  await createOrder();
};
```

---

## 9. Calcular Preço Dinamicamente

### JavaScript (Frontend)
```javascript
const calculatePrice = (quantity, size, hasLogo, textLines) => {
  let basePrice = 89.90;
  
  // Desconto por quantidade
  if (quantity >= 10) {
    basePrice *= 0.9; // 10% desconto
  } else if (quantity >= 5) {
    basePrice *= 0.95; // 5% desconto
  }
  
  // Taxa por tamanho especial
  if (['XG', 'XXG'].includes(size)) {
    basePrice += 10.00;
  }
  
  // Taxa por logo personalizado
  if (hasLogo) {
    basePrice += 15.00;
  }
  
  // Taxa por linha de texto extra (além de nome e número)
  const extraLines = Math.max(0, textLines - 2);
  basePrice += extraLines * 5.00;
  
  return (basePrice * quantity).toFixed(2);
};

// Uso
const [totalPrice, setTotalPrice] = useState(0);

useEffect(() => {
  const price = calculatePrice(
    customerInfo.quantity,
    customerInfo.size,
    !!logoUrl,
    Object.values(customText).filter(t => t.length > 0).length
  );
  setTotalPrice(price);
}, [customerInfo, logoUrl, customText]);

// Exibir
<div className="price-display">
  <strong>Total: R$ {totalPrice}</strong>
  {customerInfo.quantity >= 5 && (
    <span className="discount-badge">Desconto aplicado!</span>
  )}
</div>
```

---

## 10. Backend - Rota Personalizada

### Node.js (Backend)
```javascript
// backend/routes/orders.js

// GET - Estatísticas de pedidos
router.get('/stats', async (req, res) => {
  try {
    const stats = {
      total: await Order.countDocuments(),
      pending: await Order.countDocuments({ status: 'pending' }),
      processing: await Order.countDocuments({ status: 'processing' }),
      completed: await Order.countDocuments({ status: 'completed' }),
      cancelled: await Order.countDocuments({ status: 'cancelled' }),
      revenue: await Order.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } }
      ]),
      popularSizes: await Order.aggregate([
        { $group: { _id: '$size', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]),
      popularColors: await Order.aggregate([
        { $group: { _id: '$colors.primary', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ])
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar pedidos por email
router.get('/customer/:email', async (req, res) => {
  try {
    const orders = await Order.find({ 
      customerEmail: req.params.email 
    }).sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Duplicar pedido
router.post('/:id/duplicate', async (req, res) => {
  try {
    const original = await Order.findById(req.params.id);
    
    if (!original) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const duplicate = new Order({
      ...original.toObject(),
      _id: undefined,
      createdAt: new Date(),
      status: 'pending'
    });

    await duplicate.save();
    
    res.status(201).json({ 
      success: true,
      message: 'Pedido duplicado com sucesso!',
      order: duplicate 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## 11. Hooks Customizados (React)

### JavaScript (Frontend)
```javascript
// hooks/useCanvas.js
import { useState, useEffect, useRef } from 'react';
import { fabric } from 'fabric';

export const useCanvas = (width = 500, height = 600) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#f0f0f0'
    });

    setCanvas(fabricCanvas);

    return () => {
      fabricCanvas.dispose();
    };
  }, [width, height]);

  return [canvasRef, canvas];
};

// Uso
const MyComponent = () => {
  const [canvasRef, canvas] = useCanvas(500, 600);

  return <canvas ref={canvasRef} />;
};
```

---

## 12. Testes (Jest)

### JavaScript (Frontend)
```javascript
// __tests__/UniformCustomizer.test.js
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import UniformCustomizer from '../components/UniformCustomizer';
import axios from 'axios';

jest.mock('axios');

describe('UniformCustomizer', () => {
  test('renderiza o título', () => {
    render(<UniformCustomizer onOrderComplete={jest.fn()} />);
    expect(screen.getByText(/Personalize seu Uniforme/i)).toBeInTheDocument();
  });

  test('atualiza cor ao selecionar', () => {
    render(<UniformCustomizer onOrderComplete={jest.fn()} />);
    const colorInput = screen.getByLabelText(/Cor Principal/i);
    
    fireEvent.change(colorInput, { target: { value: '#FF0000' } });
    
    expect(colorInput.value).toBe('#FF0000');
  });

  test('cria pedido com sucesso', async () => {
    const mockOnComplete = jest.fn();
    axios.post.mockResolvedValue({ data: { success: true } });

    render(<UniformCustomizer onOrderComplete={mockOnComplete} />);
    
    // Preencher formulário
    fireEvent.change(screen.getByLabelText(/Nome Completo/i), {
      target: { value: 'João Silva' }
    });
    fireEvent.change(screen.getByLabelText(/E-mail/i), {
      target: { value: 'joao@email.com' }
    });

    // Submeter
    fireEvent.click(screen.getByText(/Fazer Pedido/i));

    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalled();
    });
  });
});
```

---

Estes exemplos cobrem os casos de uso mais comuns da aplicação! 🚀
