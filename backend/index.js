const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

    


// Database Schema
// Create a Product Schema with the following validations:
// a. Product Name -> Required
// b. Product Code -> Required and Unique
// c. Supplier Name -> Required
// d. Quantity in Stock -> Must be a non-negative number
// e. Unit Price -> Must be a positive value
// f. Reorder Level -> Must be greater than 0
// g. Status -> Default value = Available

const productSchema = new mongoose.Schema({
    productName: {
        type: String,
        unique: true,
        required: true
    },
    productCode: {
        type: String,
        unique: true,
        required: true
    },
    supplierName: {
        type: String,
        required: true
    },
    quantityInStock: {
        type: Number,
        required: true,
        min: 0
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    reorderLevel: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        default: 'Available'
    }
});

const Product = mongoose.model('Product', productSchema);

// Required validations
// POST route to create a new product
app.post('/products', async (req, res) => {
    try {
        const { productName, productCode, supplierName, quantityInStock, unitPrice, reorderLevel, status } = req.body;

        // Validate required fields
        if (!productName || !productCode || !supplierName || quantityInStock === undefined || unitPrice === undefined || reorderLevel === undefined) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const newProduct = new Product({ productName, productCode, supplierName, quantityInStock, unitPrice, reorderLevel, status });
        await newProduct.save();
        res.status(201).json(newProduct);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// GET route to retrieve all products
app.get('/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET	/products/search?name=xyz
app.get('/products/search', async (req, res) => {
    try {
        const { name } = req.query;
        let query = {};
        if (name) {
            query = { productName: { $regex: name, $options: 'i' } };
        }
        const products = await Product.find(query);
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET route to retrieve a single product by productId
app.get('/products/:id', async (req, res) => {  
    try {
        const product = await Product.findOne({ productCode: req.params.id });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }  
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT route to update a product by productCode
app.put('/products/:id', async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate({ productCode: req.params.id }, req.body, { new: true, runValidators: true });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }   
        res.json(product);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }   
});

// DELETE route to delete a product by productCode
app.delete('/products/:id', async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({ productCode: req.params.id });   
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }   
        res.json({ message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }   
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


