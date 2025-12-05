import React, { useState, useRef } from 'react';
import axios from 'axios';
import Shirt3DViewer from './Shirt3DViewerNew';
import './UniformCustomizer.css';

const UniformCustomizer = ({ onOrderComplete }) => {
  const viewerRef = useRef(null);
  const [shirtModel, setShirtModel] = useState('basic');
  const [colors, setColors] = useState({
    primary: '#FFFFFF',
    secondary: '#000000',
    accent: '#FF0000',
    sleeve: null,
    collar: null,
    cuff: null
  });
  const [customText, setCustomText] = useState({
    name: '',
    number: '',
    sponsor: '',
    custom: ''
  });
  const [customization, setCustomization] = useState({
    pattern: 'solid',
    textPosition: 'back',
    numberSize: 'large',
    logoPosition: 'center',
    useCase: 'sports',
    collarStyle: 'solid',
    cuffStyle: 'solid'
  });
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    size: 'M',
    quantity: 1
  });
  const [loading, setLoading] = useState(false);
  const [logos, setLogos] = useState({
    chest: null,
    back: null,
    sleeve: null
  });
  const [logoSettings, setLogoSettings] = useState({
    size: 0.2,
    positionX: -0.05,
    positionY: 0.08,
    positionZ: 0.12
  });
  const [autoRotate, setAutoRotate] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showLogoConfig, setShowLogoConfig] = useState(false);

  const handleColorChange = (colorType, value) => {
    setColors(prev => ({
      ...prev,
      [colorType]: value
    }));
  };

  const handleLogoUpload = (position, event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogos(prev => ({
          ...prev,
          [position]: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removelogo = (position) => {
    setLogos(prev => ({
      ...prev,
      [position]: null
    }));
  };

  const handleTextChange = (field, value) => {
    setCustomText(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const templates = {
    futebol: {
      name: '⚽ Futebol Clássico',
      colors: { primary: '#0066CC', secondary: '#FFFFFF', accent: '#FFD700', sleeve: null, collar: null, cuff: null },
      pattern: 'striped',
      collarStyle: 'contrast',
      cuffStyle: 'striped',
      useCase: 'sports'
    },
    volei: {
      name: '🏐 Vôlei Moderno',
      colors: { primary: '#FF4500', secondary: '#FFFFFF', accent: '#000000', sleeve: '#FFFFFF', collar: '#000000', cuff: '#000000' },
      pattern: 'blocks',
      collarStyle: 'solid',
      cuffStyle: 'solid',
      useCase: 'sports'
    },
    corrida: {
      name: '🏃 Corrida Performance',
      colors: { primary: '#00FF00', secondary: '#000000', accent: '#FFFF00', sleeve: null, collar: null, cuff: null },
      pattern: 'gradient',
      collarStyle: 'solid',
      cuffStyle: 'solid',
      useCase: 'sports'
    },
    corporativo: {
      name: '💼 Corporativo Clássico',
      colors: { primary: '#FFFFFF', secondary: '#000080', accent: '#000080', sleeve: null, collar: '#000080', cuff: '#000080' },
      pattern: 'solid',
      collarStyle: 'contrast',
      cuffStyle: 'ribbed',
      useCase: 'corporate'
    },
    techStartup: {
      name: '💻 Tech Startup',
      colors: { primary: '#1a1a1a', secondary: '#00D9FF', accent: '#00D9FF', sleeve: null, collar: '#00D9FF', cuff: null },
      pattern: 'gradient',
      collarStyle: 'solid',
      cuffStyle: 'solid',
      useCase: 'corporate'
    },
    escolar: {
      name: '🎓 Escolar Tradicional',
      colors: { primary: '#FFFFFF', secondary: '#000080', accent: '#FFD700', sleeve: null, collar: '#000080', cuff: '#000080' },
      pattern: 'solid',
      collarStyle: 'ribbed',
      cuffStyle: 'ribbed',
      useCase: 'school'
    }
  };

  const applyTemplate = (templateKey) => {
    const template = templates[templateKey];
    setColors(template.colors);
    setCustomization(prev => ({
      ...prev,
      pattern: template.pattern,
      collarStyle: template.collarStyle,
      cuffStyle: template.cuffStyle,
      useCase: template.useCase
    }));
    setShowTemplates(false);
  };

  const handleCustomizationChange = (field, value) => {
    setCustomization(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveToFavorites = () => {
    const design = {
      id: Date.now(),
      name: `Design ${new Date().toLocaleString('pt-BR')}`,
      shirtModel,
      colors,
      customization,
      customText,
      logos,
      timestamp: new Date().toISOString()
    };
    const savedFavorites = JSON.parse(localStorage.getItem('uniformFavorites') || '[]');
    savedFavorites.push(design);
    localStorage.setItem('uniformFavorites', JSON.stringify(savedFavorites));
    setFavorites(savedFavorites);
    alert('✅ Design salvo nos favoritos!');
  };

  const loadFavorite = (design) => {
    setShirtModel(design.shirtModel);
    setColors(design.colors);
    setCustomization(design.customization);
    setCustomText(design.customText);
    setLogos(design.logos || { chest: null, back: null, sleeve: null });
  };

  const deleteFavorite = (id) => {
    const savedFavorites = JSON.parse(localStorage.getItem('uniformFavorites') || '[]');
    const updated = savedFavorites.filter(f => f.id !== id);
    localStorage.setItem('uniformFavorites', JSON.stringify(updated));
    setFavorites(updated);
  };

  // Carregar favoritos ao montar
  React.useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('uniformFavorites') || '[]');
    setFavorites(saved);
  }, []);

  const captureScreenshot = () => {
    // Criar elemento canvas temporário para captura
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      alert('❌ Erro ao capturar screenshot');
      return;
    }

    // Converter para data URL
    const dataUrl = canvas.toDataURL('image/png');
    
    // Criar link de download
    const link = document.createElement('a');
    link.download = `uniforme-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    
    alert('✅ Screenshot salvo!');
  };

  const resetToDefault = () => {
    if (window.confirm('🔄 Deseja resetar todas as configurações para o padrão?')) {
      setShirtModel('basic');
      setColors({
        primary: '#FFFFFF',
        secondary: '#000000',
        accent: '#FF0000',
        sleeve: null,
        collar: null,
        cuff: null
      });
      setCustomText({
        name: '',
        number: '',
        sponsor: '',
        custom: ''
      });
      setCustomization({
        pattern: 'solid',
        textPosition: 'back',
        numberSize: 'large',
        logoPosition: 'center',
        useCase: 'sports',
        collarStyle: 'solid',
        cuffStyle: 'solid'
      });
      setLogos({
        chest: null,
        back: null,
        sleeve: null
      });
      alert('✅ Configurações resetadas!');
    }
  };

  const handleCustomerInfoChange = (field, value) => {
    setCustomerInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveOrder = async () => {
    if (!customerInfo.name || !customerInfo.email) {
      alert('Por favor, preencha seu nome e email.');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        customerName: customerInfo.name,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
        shirtModel: shirtModel,
        colors: colors,
        customText: customText,
        customization: customization,
        size: customerInfo.size,
        quantity: parseInt(customerInfo.quantity),
        designData: {
          model: shirtModel,
          colors: colors,
          text: customText,
          customization: customization
        },
        totalPrice: calculatePrice()
      };

      const response = await axios.post('http://localhost:5000/api/orders', orderData);
      
      alert('Pedido salvo com sucesso!');
      
      if (onOrderComplete) {
        onOrderComplete(response.data);
      }

      // Limpar formulário
      setCustomerInfo({
        name: '',
        email: '',
        phone: '',
        size: 'M',
        quantity: 1
      });
    } catch (error) {
      console.error('Erro ao salvar pedido:', error);
      alert('Erro ao salvar pedido. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    const basePrice = 50.00;
    const modelPrices = {
      'basic': 0,
      'polo': 15,
      'sueter': 25,
      'escolar': 20,
      'social': 30
    };
    const patternPrice = customization.pattern !== 'solid' ? 5 : 0;
    const textPrice = (customText.sponsor ? 10 : 0) + (customText.custom ? 5 : 0);
    
    return (basePrice + (modelPrices[shirtModel] || 0) + patternPrice + textPrice) * customerInfo.quantity;
  };

  return (
    <div className="customizer-container">
      <div className="customizer-header">
        <h1>🎨 Personalize Seu Uniforme 3D</h1>
        <p>Visualize e personalize sua camisa em tempo real com gráficos 3D profissionais</p>
        
        {/* Barra de Ações Rápidas */}
        <div className="quick-actions">
          <button 
            className="btn-action"
            onClick={() => setShowTemplates(!showTemplates)}
            title="Aplicar template pré-definido"
          >
            📋 Templates
          </button>
          <button 
            className="btn-action"
            onClick={saveToFavorites}
            title="Salvar design atual"
          >
            ⭐ Salvar Favorito
          </button>
          <button 
            className="btn-action"
            onClick={() => setAutoRotate(!autoRotate)}
            title="Ativar rotação automática"
          >
            {autoRotate ? '⏸️ Pausar' : '🔄 Girar 360°'}
          </button>
          <button 
            className="btn-action"
            onClick={captureScreenshot}
            title="Capturar screenshot em HD"
          >
            📸 Screenshot HD
          </button>
          <button 
            className="btn-action btn-reset"
            onClick={resetToDefault}
            title="Resetar todas configurações"
          >
            🔄 Resetar
          </button>
        </div>
      </div>

      {/* Modal de Templates */}
      {showTemplates && (
        <div className="modal-overlay" onClick={() => setShowTemplates(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>📋 Templates Pré-definidos</h2>
            <button className="modal-close" onClick={() => setShowTemplates(false)}>✕</button>
            <div className="templates-grid">
              {Object.entries(templates).map(([key, template]) => (
                <div 
                  key={key} 
                  className="template-card"
                  onClick={() => applyTemplate(key)}
                >
                  <div className="template-preview" style={{
                    background: `linear-gradient(135deg, ${template.colors.primary} 0%, ${template.colors.secondary} 100%)`
                  }}></div>
                  <h3>{template.name}</h3>
                  <p>{template.pattern === 'solid' ? 'Sólido' : template.pattern === 'striped' ? 'Listrado' : template.pattern === 'gradient' ? 'Gradiente' : 'Blocos'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sidebar de Favoritos */}
      {favorites.length > 0 && (
        <div className="favorites-sidebar">
          <h3>⭐ Favoritos ({favorites.length})</h3>
          <div className="favorites-list">
            {favorites.slice(-3).reverse().map(fav => (
              <div key={fav.id} className="favorite-item">
                <div className="favorite-preview" style={{
                  background: `linear-gradient(135deg, ${fav.colors.primary} 0%, ${fav.colors.secondary} 100%)`
                }}></div>
                <div className="favorite-info">
                  <small>{new Date(fav.timestamp).toLocaleDateString('pt-BR')}</small>
                </div>
                <div className="favorite-actions">
                  <button onClick={() => loadFavorite(fav)} title="Carregar">📂</button>
                  <button onClick={() => deleteFavorite(fav.id)} title="Excluir">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="customizer-content">
        {/* Visualizador 3D */}
        <div className="canvas-section">
          <div className="canvas-header">
            <h2>👕 Visualização 3D Interativa</h2>
            <p className="canvas-hint">💡 Arraste para girar • Role para zoom • Clique e segure para mover</p>
          </div>
          
          <Shirt3DViewer
            primaryColor={colors.primary}
            secondaryColor={colors.secondary}
            accentColor={colors.accent}
            sleeveColor={colors.sleeve}
            collarColor={colors.collar}
            cuffColor={colors.cuff}
            shirtModel={shirtModel}
            playerName={customText.name}
            playerNumber={customText.number}
            sponsorText={customText.sponsor}
            customText={customText.custom}
            pattern={customization.pattern}
            collarStyle={customization.collarStyle}
            cuffStyle={customization.cuffStyle}
            textPosition={customization.textPosition}
            numberSize={customization.numberSize}
            logoPosition={customization.logoPosition}
            autoRotate={autoRotate}
            chestLogo={logos.chest}
            backLogo={logos.back}
            sleeveLogo={logos.sleeve}
            logoSettings={logoSettings}
          />

          <div className="price-display">
            <h3>Preço Total</h3>
            <p className="price">R$ {calculatePrice().toFixed(2)}</p>
            <small>{customerInfo.quantity}x uniforme(s) - Tamanho {customerInfo.size}</small>
          </div>
        </div>

        {/* Painel de Controles */}
        <div className="controls-section">
          
          {/* Seleção de Modelo 3D */}
          <div className="control-group">
            <h3>👕 Modelo de Peça</h3>
            <div className="use-case-selector">
              <button
                className={`use-case-btn ${shirtModel === 'basic' ? 'active' : ''}`}
                onClick={() => setShirtModel('basic')}
              >
                👕 Camiseta Básica
              </button>
              <button
                className={`use-case-btn ${shirtModel === 'polo' ? 'active' : ''}`}
                onClick={() => setShirtModel('polo')}
              >
                🎽 Polo
              </button>
              <button
                className={`use-case-btn ${shirtModel === 'sueter' ? 'active' : ''}`}
                onClick={() => setShirtModel('sueter')}
              >
                🧥 Suéter
              </button>
              <button
                className={`use-case-btn ${shirtModel === 'escolar' ? 'active' : ''}`}
                onClick={() => setShirtModel('escolar')}
              >
                🎓 Uniforme Escolar
              </button>
              <button
                className={`use-case-btn ${shirtModel === 'social' ? 'active' : ''}`}
                onClick={() => setShirtModel('social')}
              >
                👔 Camisa Social
              </button>
            </div>
          </div>

          {/* Cores Principais */}
          <div className="control-group">
            <h3>🎨 Cores Principais</h3>
            <div className="color-pickers">
              <div className="color-picker-item">
                <label>
                  <span className="color-label">Cor Principal</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={colors.primary}
                      onChange={(e) => handleColorChange('primary', e.target.value)}
                    />
                    <input
                      type="text"
                      value={colors.primary}
                      onChange={(e) => handleColorChange('primary', e.target.value)}
                      className="color-text"
                      placeholder="#FFFFFF"
                    />
                  </div>
                </label>
              </div>

              <div className="color-picker-item">
                <label>
                  <span className="color-label">Cor Secundária</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={colors.secondary}
                      onChange={(e) => handleColorChange('secondary', e.target.value)}
                    />
                    <input
                      type="text"
                      value={colors.secondary}
                      onChange={(e) => handleColorChange('secondary', e.target.value)}
                      className="color-text"
                      placeholder="#000000"
                    />
                  </div>
                </label>
              </div>

              <div className="color-picker-item">
                <label>
                  <span className="color-label">Cor de Destaque (Textos)</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={colors.accent}
                      onChange={(e) => handleColorChange('accent', e.target.value)}
                    />
                    <input
                      type="text"
                      value={colors.accent}
                      onChange={(e) => handleColorChange('accent', e.target.value)}
                      className="color-text"
                      placeholder="#FF0000"
                    />
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Padrões */}
          <div className="control-group">
            <h3>🎨 Padrão de Design</h3>
            <p style={{ fontSize: '0.9rem', color: '#718096', marginBottom: '1rem' }}>
              Escolha entre 39 padrões diferentes
            </p>
            <div className="pattern-selector" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
              <button
                className={`pattern-btn ${customization.pattern === 'solid' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'solid')}
              >
                Sólido
              </button>
              
              {/* Listrados */}
              <button
                className={`pattern-btn ${customization.pattern === 'striped' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'striped')}
              >
                Listrado H
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'striped-vertical' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'striped-vertical')}
              >
                Listrado V
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'striped-thin' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'striped-thin')}
              >
                Listras Finas
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'striped-diagonal' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'striped-diagonal')}
              >
                Diagonal
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'striped-rainbow' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'striped-rainbow')}
              >
                Arco-Íris
              </button>
              
              {/* Gradientes */}
              <button
                className={`pattern-btn ${customization.pattern === 'gradient' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'gradient')}
              >
                Gradiente
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'gradient-radial' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'gradient-radial')}
              >
                Gradiente Radial
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'gradient-diagonal' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'gradient-diagonal')}
              >
                Gradiente Diagonal
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'gradient-triple' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'gradient-triple')}
              >
                Gradiente Triplo
              </button>
              
              {/* Blocos */}
              <button
                className={`pattern-btn ${customization.pattern === 'blocks' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'blocks')}
              >
                Blocos
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'checkerboard' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'checkerboard')}
              >
                Xadrez
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'diamonds' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'diamonds')}
              >
                Diamantes
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'triangles' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'triangles')}
              >
                Triângulos
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'hexagons' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'hexagons')}
              >
                Hexágonos
              </button>
              
              {/* Pontos */}
              <button
                className={`pattern-btn ${customization.pattern === 'dots' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'dots')}
              >
                Pontos
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'dots-large' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'dots-large')}
              >
                Pontos Grandes
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'circles' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'circles')}
              >
                Círculos
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'bubbles' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'bubbles')}
              >
                Bolhas
              </button>
              
              {/* Ondas */}
              <button
                className={`pattern-btn ${customization.pattern === 'waves' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'waves')}
              >
                Ondas
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'zigzag' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'zigzag')}
              >
                Zigue-zague
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'chevron' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'chevron')}
              >
                Chevron
              </button>
              
              {/* Linhas */}
              <button
                className={`pattern-btn ${customization.pattern === 'crosshatch' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'crosshatch')}
              >
                Cruz
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'grid' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'grid')}
              >
                Grade
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'diagonal-lines' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'diagonal-lines')}
              >
                Linhas Diagonais
              </button>
              
              {/* Especiais */}
              <button
                className={`pattern-btn ${customization.pattern === 'camouflage' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'camouflage')}
              >
                Camuflado
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'stars' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'stars')}
              >
                Estrelas
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'carbon-fiber' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'carbon-fiber')}
              >
                Fibra Carbono
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'scales' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'scales')}
              >
                Escamas
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'brick' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'brick')}
              >
                Tijolos
              </button>
              
              {/* Modernos */}
              <button
                className={`pattern-btn ${customization.pattern === 'geometric-modern' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'geometric-modern')}
              >
                Geométrico
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'abstract' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'abstract')}
              >
                Abstrato
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'pixel-art' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'pixel-art')}
              >
                Pixel Art
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'aztec' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'aztec')}
              >
                Asteca
              </button>
              <button
                className={`pattern-btn ${customization.pattern === 'moroccan' ? 'active' : ''}`}
                onClick={() => handleCustomizationChange('pattern', 'moroccan')}
              >
                Marroquino
              </button>
            </div>
          </div>

          {/* Upload de Logos */}
          <div className="control-group">
            <h3>🖼️ Upload de Logos</h3>
            
            {/* Botão para abrir configurações */}
            {(logos.chest || logos.back || logos.sleeve) && (
              <button 
                onClick={() => setShowLogoConfig(!showLogoConfig)}
                className="btn-logo-config"
                style={{
                  marginBottom: '15px',
                  padding: '10px 20px',
                  background: showLogoConfig ? '#4CAF50' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                {showLogoConfig ? '✅ Fechar Ajustes' : '⚙️ Ajustar Posição/Tamanho'}
              </button>
            )}

            {/* Painel de configuração do logo */}
            {showLogoConfig && (
              <div className="logo-config-panel" style={{
                background: 'rgba(255,255,255,0.1)',
                padding: '20px',
                borderRadius: '12px',
                marginBottom: '20px',
                backdropFilter: 'blur(10px)'
              }}>
                <h4 style={{ marginBottom: '15px', color: '#fff' }}>🎯 Ajustes Finos do Logo</h4>
                
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>
                    📏 Tamanho: {logoSettings.size.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.5"
                    step="0.01"
                    value={logoSettings.size}
                    onChange={(e) => setLogoSettings(prev => ({ ...prev, size: parseFloat(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>
                    ↔️ Posição Horizontal (X): {logoSettings.positionX.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="-0.3"
                    max="0.3"
                    step="0.01"
                    value={logoSettings.positionX}
                    onChange={(e) => setLogoSettings(prev => ({ ...prev, positionX: parseFloat(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>
                    ↕️ Posição Vertical (Y): {logoSettings.positionY.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="-0.2"
                    max="0.5"
                    step="0.01"
                    value={logoSettings.positionY}
                    onChange={(e) => setLogoSettings(prev => ({ ...prev, positionY: parseFloat(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>
                    🔍 Profundidade (Z): {logoSettings.positionZ.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="0.01"
                    max="0.3"
                    step="0.01"
                    value={logoSettings.positionZ}
                    onChange={(e) => setLogoSettings(prev => ({ ...prev, positionZ: parseFloat(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                  <small style={{ color: '#aaa', display: 'block', marginTop: '5px' }}>
                    ⚠️ Valores menores = mais próximo do tecido
                  </small>
                </div>

                <button 
                  onClick={() => setLogoSettings({ size: 0.2, positionX: -0.05, positionY: 0.08, positionZ: 0.12 })}
                  style={{
                    padding: '8px 16px',
                    background: '#ff6b6b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    marginTop: '10px'
                  }}
                >
                  🔄 Resetar Padrão
                </button>
              </div>
            )}

            <div className="logo-upload-section">
              <div className="logo-upload-item">
                <label className="upload-label">
                  <span>Logo do Peito</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload('chest', e)}
                    style={{ display: 'none' }}
                    id="chest-logo"
                  />
                  <label htmlFor="chest-logo" className="btn-upload">
                    {logos.chest ? '✅ Alterar' : '📤 Upload'}
                  </label>
                  {logos.chest && (
                    <div className="logo-preview">
                      <img src={logos.chest} alt="Logo peito" />
                      <button onClick={() => removelogo('chest')} className="btn-remove-logo">🗑️</button>
                    </div>
                  )}
                </label>
              </div>

              <div className="logo-upload-item">
                <label className="upload-label">
                  <span>Logo das Costas</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload('back', e)}
                    style={{ display: 'none' }}
                    id="back-logo"
                  />
                  <label htmlFor="back-logo" className="btn-upload">
                    {logos.back ? '✅ Alterar' : '📤 Upload'}
                  </label>
                  {logos.back && (
                    <div className="logo-preview">
                      <img src={logos.back} alt="Logo costas" />
                      <button onClick={() => removelogo('back')} className="btn-remove-logo">🗑️</button>
                    </div>
                  )}
                </label>
              </div>

              <div className="logo-upload-item">
                <label className="upload-label">
                  <span>Logo da Manga</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLogoUpload('sleeve', e)}
                    style={{ display: 'none' }}
                    id="sleeve-logo"
                  />
                  <label htmlFor="sleeve-logo" className="btn-upload">
                    {logos.sleeve ? '✅ Alterar' : '📤 Upload'}
                  </label>
                  {logos.sleeve && (
                    <div className="logo-preview">
                      <img src={logos.sleeve} alt="Logo manga" />
                      <button onClick={() => removelogo('sleeve')} className="btn-remove-logo">🗑️</button>
                    </div>
                  )}
                </label>
              </div>
            </div>
          </div>

          {/* Cores Adicionais */}
          <div className="control-group">
            <h3>✨ Cores Adicionais (Opcional)</h3>
            <div className="color-pickers">
              <div className="color-picker-item">
                <label>
                  <span className="color-label">Cor das Mangas</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={colors.sleeve || colors.primary}
                      onChange={(e) => handleColorChange('sleeve', e.target.value)}
                    />
                    <button 
                      className="btn-reset-color"
                      onClick={() => handleColorChange('sleeve', null)}
                      style={{ fontSize: '12px', padding: '4px 8px' }}
                    >
                      Padrão
                    </button>
                  </div>
                </label>
              </div>

              <div className="color-picker-item">
                <label>
                  <span className="color-label">Cor da Gola</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={colors.collar || colors.secondary}
                      onChange={(e) => handleColorChange('collar', e.target.value)}
                    />
                    <button 
                      className="btn-reset-color"
                      onClick={() => handleColorChange('collar', null)}
                      style={{ fontSize: '12px', padding: '4px 8px' }}
                    >
                      Padrão
                    </button>
                  </div>
                </label>
              </div>

              <div className="color-picker-item">
                <label>
                  <span className="color-label">Cor dos Punhos</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={colors.cuff || colors.secondary}
                      onChange={(e) => handleColorChange('cuff', e.target.value)}
                    />
                    <button 
                      className="btn-reset-color"
                      onClick={() => handleColorChange('cuff', null)}
                      style={{ fontSize: '12px', padding: '4px 8px' }}
                    >
                      Padrão
                    </button>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Estilos de Gola e Punho */}
          <div className="control-group">
            <h3>👔 Detalhes de Gola e Punho</h3>
            <div className="style-group">
              <label className="style-label">Estilo da Gola:</label>
              <div className="pattern-selector">
                <button
                  className={`pattern-btn ${customization.collarStyle === 'solid' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('collarStyle', 'solid')}
                >
                  Sólido
                </button>
                <button
                  className={`pattern-btn ${customization.collarStyle === 'striped' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('collarStyle', 'striped')}
                >
                  Listrado
                </button>
                <button
                  className={`pattern-btn ${customization.collarStyle === 'ribbed' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('collarStyle', 'ribbed')}
                >
                  Canelado
                </button>
                <button
                  className={`pattern-btn ${customization.collarStyle === 'contrast' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('collarStyle', 'contrast')}
                >
                  Contraste
                </button>
              </div>
            </div>
            <div className="style-group" style={{ marginTop: '15px' }}>
              <label className="style-label">Estilo dos Punhos:</label>
              <div className="pattern-selector">
                <button
                  className={`pattern-btn ${customization.cuffStyle === 'solid' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('cuffStyle', 'solid')}
                >
                  Sólido
                </button>
                <button
                  className={`pattern-btn ${customization.cuffStyle === 'striped' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('cuffStyle', 'striped')}
                >
                  Listrado
                </button>
                <button
                  className={`pattern-btn ${customization.cuffStyle === 'ribbed' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('cuffStyle', 'ribbed')}
                >
                  Canelado
                </button>
                <button
                  className={`pattern-btn ${customization.cuffStyle === 'contrast' ? 'active' : ''}`}
                  onClick={() => handleCustomizationChange('cuffStyle', 'contrast')}
                >
                  Contraste
                </button>
              </div>
            </div>
          </div>

          {/* Textos para Times/Esportes */}
          <div className="control-group">
            <h3>⚽ Personalização Esportiva</h3>
            <div className="text-inputs">
              <div className="input-field">
                <label>
                  <span>Nome do Jogador</span>
                  <input
                    type="text"
                    value={customText.name}
                    onChange={(e) => handleTextChange('name', e.target.value)}
                    placeholder="Ex: SILVA"
                    maxLength="15"
                  />
                </label>
              </div>

              <div className="input-field">
                <label>
                  <span>Número</span>
                  <input
                    type="text"
                    value={customText.number}
                    onChange={(e) => handleTextChange('number', e.target.value)}
                    placeholder="Ex: 10"
                    maxLength="3"
                  />
                </label>
              </div>
            </div>

            <div className="text-options">
              <div className="option-field">
                <label>Posição do Número:</label>
                <select
                  value={customization.textPosition}
                  onChange={(e) => handleCustomizationChange('textPosition', e.target.value)}
                >
                  <option value="back">Costas</option>
                  <option value="front">Frente</option>
                  <option value="both">Frente e Costas</option>
                </select>
              </div>

              <div className="option-field">
                <label>Tamanho do Número:</label>
                <select
                  value={customization.numberSize}
                  onChange={(e) => handleCustomizationChange('numberSize', e.target.value)}
                >
                  <option value="small">Pequeno</option>
                  <option value="medium">Médio</option>
                  <option value="large">Grande</option>
                </select>
              </div>
            </div>
          </div>

          {/* Textos para Empresas/Eventos */}
          <div className="control-group">
            <h3>💼 Personalização Corporativa/Eventos</h3>
            <div className="text-inputs">
              <div className="input-field">
                <label>
                  <span>Nome da Empresa/Patrocinador</span>
                  <input
                    type="text"
                    value={customText.sponsor}
                    onChange={(e) => handleTextChange('sponsor', e.target.value)}
                    placeholder="Ex: TECH CORP"
                    maxLength="20"
                  />
                </label>
              </div>

              <div className="input-field">
                <label>
                  <span>Texto Personalizado</span>
                  <input
                    type="text"
                    value={customText.custom}
                    onChange={(e) => handleTextChange('custom', e.target.value)}
                    placeholder="Ex: Turma 2025 / Formandos"
                    maxLength="25"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Informações do Cliente */}
          <div className="control-group">
            <h3>📋 Informações do Pedido</h3>
            <div className="customer-inputs">
              <div className="input-field">
                <label>
                  <span>Seu Nome *</span>
                  <input
                    type="text"
                    value={customerInfo.name}
                    onChange={(e) => handleCustomerInfoChange('name', e.target.value)}
                    placeholder="Nome completo"
                    required
                  />
                </label>
              </div>

              <div className="input-field">
                <label>
                  <span>Email *</span>
                  <input
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => handleCustomerInfoChange('email', e.target.value)}
                    placeholder="seu@email.com"
                    required
                  />
                </label>
              </div>

              <div className="input-field">
                <label>
                  <span>Telefone</span>
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={(e) => handleCustomerInfoChange('phone', e.target.value)}
                    placeholder="(00) 00000-0000"
                  />
                </label>
              </div>

              <div className="input-row">
                <div className="input-field">
                  <label>
                    <span>Tamanho</span>
                    <select
                      value={customerInfo.size}
                      onChange={(e) => handleCustomerInfoChange('size', e.target.value)}
                    >
                      <option value="PP">PP</option>
                      <option value="P">P</option>
                      <option value="M">M</option>
                      <option value="G">G</option>
                      <option value="GG">GG</option>
                      <option value="XG">XG</option>
                    </select>
                  </label>
                </div>

                <div className="input-field">
                  <label>
                    <span>Quantidade</span>
                    <input
                      type="number"
                      value={customerInfo.quantity}
                      onChange={(e) => handleCustomerInfoChange('quantity', e.target.value)}
                      min="1"
                      max="1000"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Botão de Salvar */}
          <button
            className="btn-save-order"
            onClick={handleSaveOrder}
            disabled={loading}
          >
            {loading ? '⏳ Salvando...' : '💾 Salvar Pedido'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UniformCustomizer;
