const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// GET - Listar todos os pedidos
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar pedido por ID
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Criar novo pedido
router.post('/', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.status(201).json({ 
      success: true, 
      message: 'Pedido criado com sucesso!',
      order 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT - Atualizar pedido
router.put('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    res.json({ 
      success: true, 
      message: 'Pedido atualizado com sucesso!',
      order 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE - Deletar pedido
router.delete('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    res.json({ 
      success: true, 
      message: 'Pedido deletado com sucesso!' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
