const express = require('express');
const router = express.Router();
const { Order, OrderItem, Product, User } = require('../models');
const sequelize = require('../config/db');
const { authenticate, adminOnly } = require('../middleware/auth');

// Get orders (Admins see all, Users see their own)
router.get('/', authenticate, async (req, res) => {
  try {
    let orders;
    if (req.user.role === 'admin') {
      orders = await Order.findAll({
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'email']
          },
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product', attributes: ['name', 'image'] }]
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      orders = await Order.findAll({
        where: { userId: req.user.id },
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product', attributes: ['name', 'image'] }]
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    }
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Server error while fetching orders' });
  }
});

// Create a new order (Checkout with transactional integrity)
router.post('/', authenticate, async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { items, shippingAddress, contactPhone } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Cart items are required' });
    }

    if (!shippingAddress || !contactPhone) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Shipping address and contact phone are required' });
    }

    let totalAmount = 0;
    const orderItemsToCreate = [];

    // Process and validate each item
    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity || parseInt(quantity) <= 0) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Invalid product or quantity in cart' });
      }

      // Fetch product with transaction lock to ensure stock doesn't shift
      const product = await Product.findByPk(productId, { transaction, lock: true });

      if (!product) {
        await transaction.rollback();
        return res.status(404).json({ message: `Product with ID ${productId} not found` });
      }

      if (product.stock < quantity) {
        await transaction.rollback();
        return res.status(400).json({ message: `Insufficient stock for product: ${product.name}. Available: ${product.stock}, Requested: ${quantity}` });
      }

      const itemPrice = parseFloat(product.price);
      const subtotal = itemPrice * quantity;
      totalAmount += subtotal;

      // Decrement stock
      await product.update({ stock: product.stock - quantity }, { transaction });

      orderItemsToCreate.push({
        productId,
        quantity,
        price: itemPrice
      });
    }

    // Create the Order
    const newOrder = await Order.create({
      userId: req.user.id,
      totalAmount,
      status: 'pending',
      shippingAddress,
      contactPhone
    }, { transaction });

    // Create OrderItems linked to the new order
    const itemsWithOrderId = orderItemsToCreate.map(item => ({
      ...item,
      orderId: newOrder.id
    }));

    await OrderItem.bulkCreate(itemsWithOrderId, { transaction });

    await transaction.commit();

    // Fetch complete order details (with product labels) to return to client
    const completedOrder = await Order.findByPk(newOrder.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['name', 'image'] }]
        }
      ]
    });

    res.status(201).json(completedOrder);
  } catch (error) {
    await transaction.rollback();
    console.error('Error during checkout transaction:', error);
    res.status(500).json({ message: 'Order processing failed due to server error' });
  }
});

// Update order status (Admin only)
router.put('/:id/status', authenticate, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await order.update({ status });

    // Fetch the fully populated updated order
    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email']
        },
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['name', 'image'] }]
        }
      ]
    });

    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Server error while updating order status' });
  }
});

module.exports = router;
