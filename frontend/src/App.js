import React, { useState } from 'react';
import UniformCustomizer from './components/UniformCustomizer';
import OrderList from './components/OrderList';
import Header from './components/Header';
import './App.css';

function App() {
  const [orderComplete, setOrderComplete] = useState(false);
  const [currentView, setCurrentView] = useState('customizer'); // 'customizer' ou 'orders'

  return (
    <div className="App">
      <Header />
      <header className="App-header">
        <h1>🎽 Personalização de Uniformes</h1>
        <p>Crie seu uniforme personalizado em tempo real</p>
        
        <nav className="nav-tabs">
          <button 
            className={currentView === 'customizer' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => {
              setCurrentView('customizer');
              setOrderComplete(false);
            }}
          >
            🎨 Personalizar
          </button>
          <button 
            className={currentView === 'orders' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setCurrentView('orders')}
          >
            📋 Meus Pedidos
          </button>
        </nav>
      </header>
      
      <main className="App-main">
        {currentView === 'customizer' ? (
          orderComplete ? (
            <div className="success-message">
              <h2>✅ Pedido realizado com sucesso!</h2>
              <p>Você receberá um e-mail com os detalhes do seu pedido.</p>
              <div className="success-actions">
                <button 
                  className="btn-primary"
                  onClick={() => setOrderComplete(false)}
                >
                  Fazer Novo Pedido
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => setCurrentView('orders')}
                >
                  Ver Meus Pedidos
                </button>
              </div>
            </div>
          ) : (
            <UniformCustomizer onOrderComplete={() => setOrderComplete(true)} />
          )
        ) : (
          <OrderList />
        )}
      </main>
      
      <footer className="App-footer">
        <p>&copy; 2025 Personalização de Uniformes. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

export default App;
