import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

function normalizeOrder(order) {
  const normalized = order.toObject
    ? order.toObject({ getters: true, versionKey: false })
    : { ...order };
  normalized.id = normalized._id;
  delete normalized._id;
  if (normalized.user?._id) {
    normalized.user = {
      id: normalized.user._id,
      name: normalized.user.name,
      email: normalized.user.email,
      phone: normalized.user.phone,
    };
  }
  return normalized;
}

function makeOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MSB-${stamp}${rand}`.slice(0, 16);
}

export async function createOrder(req, res) {
  try {
    const { items, shipping } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Your cart is empty" });
    }

    const name = typeof shipping?.name === "string" ? shipping.name.trim() : "";
    const phone = typeof shipping?.phone === "string" ? shipping.phone.trim() : "";
    const address = typeof shipping?.address === "string" ? shipping.address.trim() : "";
    const city = typeof shipping?.city === "string" ? shipping.city.trim() : "";
    const note = typeof shipping?.note === "string" ? shipping.note.trim() : "";

    if (!name || !phone || !address) {
      return res.status(400).json({ error: "Name, phone, and address are required" });
    }

    const orderItems = [];
    for (const item of items) {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const productId = item.productId || item.id;
      const product = productId ? await Product.findById(productId) : null;

      if (!product) {
        return res.status(400).json({
          error: `Product not found: ${item.name || productId || "unknown"}`,
        });
      }

      if (product.inStock === false) {
        return res.status(400).json({ error: `${product.name} is out of stock` });
      }

      orderItems.push({
        productId: product._id,
        name: product.name,
        image: product.image || "",
        price: Number(product.price) || 0,
        quantity,
        size: typeof item.size === "string" ? item.size : item.selectedSize || "",
        color: typeof item.color === "string" ? item.color : item.selectedColor || "",
      });
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const order = await Order.create({
      orderNumber: makeOrderNumber(),
      user: req.user._id,
      items: orderItems,
      subtotal,
      total: subtotal,
      shipping: { name, phone, address, city, note },
      paymentMethod: "cod",
      status: "pending",
    });

    await User.findByIdAndUpdate(req.user._id, {
      name,
      phone,
      address: city ? `${address}, ${city}` : address,
    });

    res.status(201).json({ order: normalizeOrder(order) });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to place order" });
  }
}

export async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders.map(normalizeOrder));
  } catch {
    res.status(500).json({ error: "Failed to load orders" });
  }
}

export async function getOrderById(req, res) {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email phone");
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const isOwner = String(order.user?._id || order.user) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not allowed to view this order" });
    }

    res.json(normalizeOrder(order));
  } catch {
    res.status(500).json({ error: "Failed to load order" });
  }
}

export async function getAllOrders(_req, res) {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });
    res.json(orders.map(normalizeOrder));
  } catch {
    res.status(500).json({ error: "Failed to load orders" });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    ).populate("user", "name email phone");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ order: normalizeOrder(order) });
  } catch {
    res.status(500).json({ error: "Failed to update order" });
  }
}
