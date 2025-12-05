import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './OrderList.css';

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`/api/orders/${orderId}`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const deleteOrder = async (orderId) => {
    if (window.confirm('Tem certeza que deseja excluir este pedido?')) {
      try {
        await axios.delete(`/api/orders/${orderId}`);
        fetchOrders();
        setSelectedOrder(null);
      } catch (error) {
        console.error('Erro ao deletar pedido:', error);
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      processing: '#2196f3',
      completed: '#4caf50',
      cancelled: '#f44336'
    };
    return colors[status] || '#999';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pendente',
      processing: 'Em Produção',
      completed: 'Concluído',
      cancelled: 'Cancelado'
    };
    return labels[status] || status;
  };

  if (loading) {
    return <div className="loading">Carregando pedidos...</div>;
  }

  return (
    <div className="order-list-container">
      <h2>📋 Pedidos de Uniformes</h2>
      
      {orders.length === 0 ? (
        <div className="no-orders">
          <p>Nenhum pedido encontrado.</p>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map(order => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <h3>{order.customerName}</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {getStatusLabel(order.status)}
                </span>
              </div>
              
              <div className="order-preview">
                {order.previewImage && (
                  <img src={order.previewImage} alt="Preview" />
                )}
              </div>
              
              <div className="order-info">
                <p><strong>Email:</strong> {order.customerEmail}</p>
                <p><strong>Modelo:</strong> {order.shirtModel}</p>
                <p><strong>Tamanho:</strong> {order.size}</p>
                <p><strong>Quantidade:</strong> {order.quantity}</p>
                <p><strong>Total:</strong> R$ {order.totalPrice.toFixed(2)}</p>
                <p><strong>Data:</strong> {new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
              </div>
              
              <div className="order-actions">
                <button 
                  onClick={() => setSelectedOrder(order)}
                  className="btn-view"
                >
                  Ver Detalhes
                </button>
                
                <select
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                  className="status-select"
                >
                  <option value="pending">Pendente</option>
                  <option value="processing">Em Produção</option>
                  <option value="completed">Concluído</option>
                  <option value="cancelled">Cancelado</option>
                </select>
                
                <button 
                  onClick={() => deleteOrder(order._id)}
                  className="btn-delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
            
            <h2>Detalhes do Pedido</h2>
            
            <div className="modal-body">
              <div className="detail-section">
                <h3>Cliente</h3>
                <p><strong>Nome:</strong> {selectedOrder.customerName}</p>
                <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
                <p><strong>Telefone:</strong> {selectedOrder.customerPhone || 'Não informado'}</p>
              </div>
              
              <div className="detail-section">
                <h3>Uniforme</h3>
                <p><strong>Modelo:</strong> {selectedOrder.shirtModel}</p>
                <p><strong>Cor Principal:</strong> <span className="color-box" style={{backgroundColor: selectedOrder.colors.primary}}></span> {selectedOrder.colors.primary}</p>
                <p><strong>Cor Secundária:</strong> <span className="color-box" style={{backgroundColor: selectedOrder.colors.secondary}}></span> {selectedOrder.colors.secondary}</p>
                <p><strong>Cor de Destaque:</strong> <span className="color-box" style={{backgroundColor: selectedOrder.colors.accent}}></span> {selectedOrder.colors.accent}</p>
                <p><strong>Nome:</strong> {selectedOrder.customText.name || 'Não informado'}</p>
                <p><strong>Número:</strong> {selectedOrder.customText.number || 'Não informado'}</p>
              </div>
              
              <div className="detail-section">
                <h3>Pedido</h3>
                <p><strong>Tamanho:</strong> {selectedOrder.size}</p>
                <p><strong>Quantidade:</strong> {selectedOrder.quantity}</p>
                <p><strong>Valor Total:</strong> R$ {selectedOrder.totalPrice.toFixed(2)}</p>
                <p><strong>Status:</strong> {getStatusLabel(selectedOrder.status)}</p>
                <p><strong>Data do Pedido:</strong> {new Date(selectedOrder.createdAt).toLocaleString('pt-BR')}</p>
              </div>
              
              <div className="detail-section">
                <h3>Preview</h3>
                {selectedOrder.previewImage && (
                  <img src={selectedOrder.previewImage} alt="Preview" style={{maxWidth: '100%'}} />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderList;
