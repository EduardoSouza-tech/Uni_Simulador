import React, { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import axios from 'axios';
import './UniformCustomizer.css';

const UniformCustomizer = ({ onOrderComplete }) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [shirtModel, setShirtModel] = useState('basic');
  const [colors, setColors] = useState({
    primary: '#FFFFFF',
    secondary: '#000000',
    accent: '#FF0000'
  });
  const [customText, setCustomText] = useState({
    name: '',
    number: ''
  });
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    size: 'M',
    quantity: 1
  });
  const [loading, setLoading] = useState(false);

  // Inicializar canvas
  useEffect(() => {
    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: 500,
      height: 600,
      backgroundColor: '#f0f0f0'
    });

    setCanvas(fabricCanvas);

    // Carregar camisa SVG inicial
    loadShirtSVG(fabricCanvas, shirtModel, colors);

    return () => {
      fabricCanvas.dispose();
    };
  }, []);

  // Atualizar camisa quando modelo ou cores mudarem
  useEffect(() => {
    if (canvas) {
      canvas.clear();
      canvas.backgroundColor = '#f0f0f0';
      loadShirtSVG(canvas, shirtModel, colors);
      
      // Recriar textos se existirem
      if (customText.name) {
        addText(canvas, customText.name, 'name');
      }
      if (customText.number) {
        addText(canvas, customText.number, 'number');
      }
      
      canvas.renderAll();
    }
  }, [shirtModel, colors]);

  // Função para criar camisa com canvas (sem SVG)
  const loadShirtSVG = (fabricCanvas, model, shirtColors) => {
    createRealisticShirt(fabricCanvas, model, shirtColors);
  };

  // Criar camisa realista com Fabric.js
  const createRealisticShirt = (fabricCanvas, model, shirtColors) => {
    // Criar gradiente para o corpo
    const bodyGradient = new fabric.Gradient({
      type: 'linear',
      coords: { x1: 0, y1: 0, x2: 400, y2: 0 },
      colorStops: [
        { offset: 0, color: adjustBrightness(shirtColors.primary, -15) },
        { offset: 0.3, color: shirtColors.primary },
        { offset: 0.7, color: shirtColors.primary },
        { offset: 1, color: adjustBrightness(shirtColors.primary, -15) }
      ]
    });

    // Manga Esquerda
    const leftSleeve = new fabric.Polygon([
      { x: 50, y: 120 },
      { x: 30, y: 140 },
      { x: 35, y: 180 },
      { x: 65, y: 180 },
      { x: 80, y: 120 }
    ], {
      fill: new fabric.Gradient({
        type: 'linear',
        coords: { x1: 30, y1: 0, x2: 80, y2: 0 },
        colorStops: [
          { offset: 0, color: adjustBrightness(shirtColors.primary, -25) },
          { offset: 1, color: adjustBrightness(shirtColors.primary, -5) }
        ]
      }),
      stroke: adjustBrightness(shirtColors.secondary, -20),
      strokeWidth: 2,
      selectable: false,
      shadow: new fabric.Shadow({
        color: 'rgba(0,0,0,0.3)',
        blur: 10,
        offsetX: -2,
        offsetY: 3
      })
    });

    // Manga Direita
    const rightSleeve = new fabric.Polygon([
      { x: 320, y: 120 },
      { x: 335, y: 180 },
      { x: 365, y: 180 },
      { x: 370, y: 140 },
      { x: 350, y: 120 }
    ], {
      fill: new fabric.Gradient({
        type: 'linear',
        coords: { x1: 320, y1: 0, x2: 370, y2: 0 },
        colorStops: [
          { offset: 0, color: adjustBrightness(shirtColors.primary, -5) },
          { offset: 1, color: adjustBrightness(shirtColors.primary, -25) }
        ]
      }),
      stroke: adjustBrightness(shirtColors.secondary, -20),
      strokeWidth: 2,
      selectable: false,
      shadow: new fabric.Shadow({
        color: 'rgba(0,0,0,0.3)',
        blur: 10,
        offsetX: 2,
        offsetY: 3
      })
    });

    fabricCanvas.add(leftSleeve, rightSleeve);

    // Corpo Principal
    const body = new fabric.Polygon([
      { x: 80, y: 120 },
      { x: 70, y: 140 },
      { x: 60, y: 450 },
      { x: 340, y: 450 },
      { x: 330, y: 140 },
      { x: 320, y: 120 }
    ], {
      fill: bodyGradient,
      stroke: shirtColors.secondary,
      strokeWidth: 2.5,
      selectable: false,
      shadow: new fabric.Shadow({
        color: 'rgba(0,0,0,0.4)',
        blur: 20,
        offsetX: 0,
        offsetY: 8
      })
    });

    fabricCanvas.add(body);

    // Adicionar detalhes do modelo
    if (model === 'striped') {
      // Listras horizontais
      for (let i = 0; i < 8; i++) {
        const stripe = new fabric.Polygon([
          { x: 80, y: 160 + (i * 40) },
          { x: 70 + (i * 0.5), y: 180 + (i * 40) },
          { x: 70 + (i * 0.5), y: 200 + (i * 40) },
          { x: 80, y: 180 + (i * 40) },
          { x: 320, y: 180 + (i * 40) },
          { x: 330 - (i * 0.5), y: 200 + (i * 40) },
          { x: 330 - (i * 0.5), y: 180 + (i * 40) },
          { x: 320, y: 160 + (i * 40) }
        ], {
          fill: new fabric.Gradient({
            type: 'linear',
            coords: { x1: 70, y1: 0, x2: 330, y2: 0 },
            colorStops: [
              { offset: 0, color: adjustBrightness(shirtColors.accent, -10) },
              { offset: 0.5, color: shirtColors.accent },
              { offset: 1, color: adjustBrightness(shirtColors.accent, -10) }
            ]
          }),
          selectable: false,
          opacity: 0.65
        });
        fabricCanvas.add(stripe);
      }
    } else if (model === 'collar') {
      // Gola Polo
      const poloCollar = new fabric.Rect({
        left: 150,
        top: 120,
        width: 100,
        height: 45,
        fill: new fabric.Gradient({
          type: 'linear',
          coords: { x1: 0, y1: 120, x2: 0, y2: 165 },
          colorStops: [
            { offset: 0, color: shirtColors.secondary },
            { offset: 1, color: adjustBrightness(shirtColors.secondary, -25) }
          ]
        }),
        stroke: adjustBrightness(shirtColors.secondary, -30),
        strokeWidth: 2,
        selectable: false,
        rx: 3,
        ry: 3
      });

      const collarOpening = new fabric.Rect({
        left: 195,
        top: 165,
        width: 10,
        height: 50,
        fill: adjustBrightness(shirtColors.secondary, -15),
        selectable: false
      });

      fabricCanvas.add(poloCollar, collarOpening);

      // Botões da polo
      [0, 1, 2].forEach((i) => {
        const button = new fabric.Circle({
          left: 200,
          top: 175 + (i * 20),
          radius: 5,
          fill: new fabric.Gradient({
            type: 'radial',
            coords: { x1: 200, y1: 175 + (i * 20), x2: 200, y2: 175 + (i * 20), r1: 0, r2: 5 },
            colorStops: [
              { offset: 0, color: '#FFFFFF' },
              { offset: 0.6, color: '#E0E0E0' },
              { offset: 1, color: '#BBBBBB' }
            ]
          }),
          stroke: '#999999',
          strokeWidth: 1,
          selectable: false,
          shadow: new fabric.Shadow({
            color: 'rgba(0,0,0,0.4)',
            blur: 3,
            offsetX: 1,
            offsetY: 1
          })
        });

        const buttonHole = new fabric.Circle({
          left: 200,
          top: 175 + (i * 20),
          radius: 2,
          fill: 'transparent',
          stroke: '#888888',
          strokeWidth: 0.5,
          selectable: false
        });

        fabricCanvas.add(button, buttonHole);
      });
    }

    // Gola em V
    const collarV = new fabric.Triangle({
      left: 185,
      top: 120,
      width: 30,
      height: 45,
      fill: new fabric.Gradient({
        type: 'linear',
        coords: { x1: 0, y1: 120, x2: 0, y2: 165 },
        colorStops: [
          { offset: 0, color: shirtColors.secondary },
          { offset: 1, color: adjustBrightness(shirtColors.secondary, -30) }
        ]
      }),
      angle: 180,
      selectable: false,
      shadow: new fabric.Shadow({
        color: 'rgba(0,0,0,0.5)',
        blur: 6,
        offsetX: 0,
        offsetY: 3
      })
    });

    fabricCanvas.add(collarV);

    // Costuras decorativas
    const leftStitch = new fabric.Line([65, 145, 62, 445], {
      stroke: adjustBrightness(shirtColors.secondary, -50),
      strokeWidth: 1,
      strokeDashArray: [4, 4],
      selectable: false,
      opacity: 0.4
    });

    const rightStitch = new fabric.Line([335, 145, 338, 445], {
      stroke: adjustBrightness(shirtColors.secondary, -50),
      strokeWidth: 1,
      strokeDashArray: [4, 4],
      selectable: false,
      opacity: 0.4
    });

    fabricCanvas.add(leftStitch, rightStitch);

    // Highlight de tecido
    const highlight = new fabric.Ellipse({
      left: 140,
      top: 220,
      rx: 50,
      ry: 120,
      fill: 'rgba(255, 255, 255, 0.12)',
      selectable: false,
      angle: -15
    });

    fabricCanvas.add(highlight);

    fabricCanvas.renderAll();
  };

  // Função auxiliar para ajustar brilho da cor
  const adjustBrightness = (color, amount) => {
    if (!color || color.indexOf('#') !== 0) return color;
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  // Adicionar texto
  const addText = (fabricCanvas, text, type) => {
    // Remover texto anterior do mesmo tipo
    const objects = fabricCanvas.getObjects();
    objects.forEach(obj => {
      if (obj.customType === type) {
        fabricCanvas.remove(obj);
      }
    });

    if (!text) return;

    const textOptions = {
      fontSize: type === 'number' ? 80 : 30,
      fill: colors.secondary,
      fontWeight: 'bold',
      fontFamily: 'Arial',
      customType: type
    };

    const fabricText = new fabric.Text(text, textOptions);
    
    if (type === 'name') {
      fabricText.set({ left: 250 - (fabricText.width / 2), top: 350 });
    } else if (type === 'number') {
      fabricText.set({ left: 250 - (fabricText.width / 2), top: 250 });
    }

    fabricCanvas.add(fabricText);
    fabricCanvas.renderAll();
  };

  // Upload de logo
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post('/api/upload', formData);
      
      fabric.Image.fromURL(response.data.url, (img) => {
        img.scale(0.15);
        img.set({
          left: 200,
          top: 180
        });
        canvas.add(img);
        canvas.renderAll();
      }, { crossOrigin: 'anonymous' });
    } catch (error) {
      alert('Erro ao fazer upload da imagem');
      console.error(error);
    }
  };

  // Salvar pedido
  const handleSaveOrder = async () => {
    if (!customerInfo.name || !customerInfo.email) {
      alert('Por favor, preencha seu nome e e-mail');
      return;
    }

    setLoading(true);

    try {
      // Gerar preview em base64
      const previewImage = canvas.toDataURL('image/png');
      
      // Salvar estado do canvas
      const designData = JSON.stringify(canvas.toJSON(['customType']));

      const orderData = {
        customerName: customerInfo.name,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
        shirtModel: shirtModel,
        colors: colors,
        customText: customText,
        designData: designData,
        previewImage: previewImage,
        size: customerInfo.size,
        quantity: parseInt(customerInfo.quantity),
        totalPrice: 89.90 * parseInt(customerInfo.quantity)
      };

      await axios.post('/api/orders', orderData);
      
      onOrderComplete();
    } catch (error) {
      alert('Erro ao salvar pedido');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Download da imagem
  const handleDownload = () => {
    const dataURL = canvas.toDataURL({
      format: 'png',
      quality: 1
    });
    
    const link = document.createElement('a');
    link.download = 'uniforme-personalizado.png';
    link.href = dataURL;
    link.click();
  };

  return (
    <div className="customizer-container">
      <div className="customizer-panel">
        <h2>Personalize seu Uniforme</h2>
        
        {/* Seleção de Modelo */}
        <div className="control-group">
          <label>Modelo da Camisa</label>
          <select 
            value={shirtModel} 
            onChange={(e) => setShirtModel(e.target.value)}
            className="select-input"
          >
            <option value="basic">Básica</option>
            <option value="striped">Listrada</option>
            <option value="collar">Gola Polo</option>
          </select>
        </div>

        {/* Cores */}
        <div className="control-group">
          <label>Cor Principal</label>
          <input
            type="color"
            value={colors.primary}
            onChange={(e) => setColors({ ...colors, primary: e.target.value })}
            className="color-input"
          />
        </div>

        <div className="control-group">
          <label>Cor Secundária</label>
          <input
            type="color"
            value={colors.secondary}
            onChange={(e) => setColors({ ...colors, secondary: e.target.value })}
            className="color-input"
          />
        </div>

        <div className="control-group">
          <label>Cor de Destaque</label>
          <input
            type="color"
            value={colors.accent}
            onChange={(e) => setColors({ ...colors, accent: e.target.value })}
            className="color-input"
          />
        </div>

        {/* Texto */}
        <div className="control-group">
          <label>Nome no Uniforme</label>
          <input
            type="text"
            value={customText.name}
            onChange={(e) => {
              setCustomText({ ...customText, name: e.target.value });
              addText(canvas, e.target.value, 'name');
            }}
            placeholder="Ex: SILVA"
            maxLength={15}
            className="text-input"
          />
        </div>

        <div className="control-group">
          <label>Número</label>
          <input
            type="text"
            value={customText.number}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '');
              setCustomText({ ...customText, number: value });
              addText(canvas, value, 'number');
            }}
            placeholder="Ex: 10"
            maxLength={2}
            className="text-input"
          />
        </div>

        {/* Upload de Logo */}
        <div className="control-group">
          <label>Logo/Imagem</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="file-input"
          />
        </div>

        {/* Informações do Cliente */}
        <hr className="divider" />
        <h3>Dados do Pedido</h3>

        <div className="control-group">
          <label>Nome Completo *</label>
          <input
            type="text"
            value={customerInfo.name}
            onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
            placeholder="Seu nome"
            className="text-input"
          />
        </div>

        <div className="control-group">
          <label>E-mail *</label>
          <input
            type="email"
            value={customerInfo.email}
            onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
            placeholder="seu@email.com"
            className="text-input"
          />
        </div>

        <div className="control-group">
          <label>Telefone</label>
          <input
            type="tel"
            value={customerInfo.phone}
            onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
            placeholder="(00) 00000-0000"
            className="text-input"
          />
        </div>

        <div className="control-group">
          <label>Tamanho</label>
          <select 
            value={customerInfo.size} 
            onChange={(e) => setCustomerInfo({ ...customerInfo, size: e.target.value })}
            className="select-input"
          >
            <option value="PP">PP</option>
            <option value="P">P</option>
            <option value="M">M</option>
            <option value="G">G</option>
            <option value="GG">GG</option>
            <option value="XG">XG</option>
          </select>
        </div>

        <div className="control-group">
          <label>Quantidade</label>
          <input
            type="number"
            min="1"
            max="100"
            value={customerInfo.quantity}
            onChange={(e) => setCustomerInfo({ ...customerInfo, quantity: e.target.value })}
            className="text-input"
          />
        </div>

        <div className="price-display">
          <strong>Total: R$ {(89.90 * customerInfo.quantity).toFixed(2)}</strong>
        </div>

        {/* Botões */}
        <div className="button-group">
          <button onClick={handleDownload} className="btn-secondary">
            💾 Baixar Imagem
          </button>
          <button 
            onClick={handleSaveOrder} 
            className="btn-primary"
            disabled={loading}
          >
            {loading ? '⏳ Processando...' : '🛒 Fazer Pedido'}
          </button>
        </div>
      </div>

      <div className="canvas-container">
        <h2>Visualização em Tempo Real</h2>
        <div className="canvas-wrapper">
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
};

export default UniformCustomizer;
