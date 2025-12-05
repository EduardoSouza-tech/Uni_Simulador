import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="logo-section">
          <img src="/uni.jpg" alt="UNI Logo" className="logo-img" />
          <div className="logo-text">
            <h1>UNI</h1>
            <p>Uniformes Personalizados</p>
          </div>
        </div>
        <nav className="nav-menu">
          <a href="#customizar">Personalizar</a>
          <a href="#modelos">Modelos</a>
          <a href="#sobre">Sobre</a>
          <a href="#contato">Contato</a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
