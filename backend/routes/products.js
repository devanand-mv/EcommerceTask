const express = require('express');
const router = express.Router();
const { Product } = require('../models');
const { authenticate, adminOnly } = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Server error while fetching products' });
  }
});

// Get a single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ message: 'Server error while fetching product' });
  }
});

// Create a product (Admin only)
router.post('/', authenticate, adminOnly, async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;

    if (!name || !description || price === undefined || !image || !category || stock === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (parseFloat(price) < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    if (parseInt(stock) < 0) {
      return res.status(400).json({ message: 'Stock cannot be negative' });
    }

    const newProduct = await Product.create({
      name,
      description,
      price: parseFloat(price),
      image,
      category,
      stock: parseInt(stock)
    });

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ message: 'Server error while creating product' });
  }
});

// Update a product (Admin only)
router.put('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (price !== undefined && parseFloat(price) < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    if (stock !== undefined && parseInt(stock) < 0) {
      return res.status(400).json({ message: 'Stock cannot be negative' });
    }

    await product.update({
      name: name !== undefined ? name : product.name,
      description: description !== undefined ? description : product.description,
      price: price !== undefined ? parseFloat(price) : product.price,
      image: image !== undefined ? image : product.image,
      category: category !== undefined ? category : product.category,
      stock: stock !== undefined ? parseInt(stock) : product.stock
    });

    res.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Server error while updating product' });
  }
});

// Delete a product (Admin only)
router.delete('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.destroy();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Server error while deleting product' });
  }
});

module.exports = router;
