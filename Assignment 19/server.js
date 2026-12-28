require('dotenv').config();
const express = require('express');
const Stripe = require('stripe');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./openapi.json');

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const baseUrl = 'http://127.0.0.1:3000';

// Price sirf backend par (amount cents mein)
const products = {
  session: { name: 'Personal Training Session', amount: 1500, mode: 'payment' },
  monthly: { name: 'Premium Gym Membership', amount: 2500, mode: 'subscription' }
};

// Recent webhook events (server band hone par khatam)
const events = [];

// Webhook express.json() se PEHLE hona zaroori hai (raw body chahiye)
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers['stripe-signature'],
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.log('Invalid signature:', error.message);
    return res.status(400).send('Invalid signature');
  }

  const messages = {
    'checkout.session.completed': 'Checkout completed',
    'payment_intent.payment_failed': 'Payment attempt failed',
    'invoice.paid': 'Invoice paid',
    'invoice.payment_failed': 'Invoice payment failed',
    'customer.subscription.created': 'New subscription created',
    'customer.subscription.deleted': 'Subscription ended'
  };

  const message = messages[event.type];
  if (message) {
    console.log(`[WEBHOOK] ${event.type} -> ${message} (${event.data.object.id})`);
    events.unshift({ type: event.type, message, time: new Date().toISOString() });
    events.splice(10);
  }
  res.json({ received: true });
});

app.use(express.json());
app.use(express.static('public'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.post('/api/checkout', async (req, res) => {
  try {
    const type = req.body?.type;
    if (!['session', 'monthly'].includes(type)) {
      return res.status(400).json({ error: 'Invalid product' });
    }
    const product = products[type];

    const priceData = {
      currency: 'usd',
      unit_amount: product.amount,
      product_data: { name: product.name }
    };
    if (type === 'monthly') {
      priceData.recurring = { interval: 'month' };
    }

    const session = await stripe.checkout.sessions.create({
      mode: product.mode,
      line_items: [{ price_data: priceData, quantity: 1 }],
      adaptive_pricing: { enabled: false },
      success_url: baseUrl + '/?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: baseUrl + '/?cancelled=true',
      metadata: { project: 'fitzone', type }
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error(error.message);
    res.status(502).json({ error: 'Checkout could not be created' });
  }
});

app.get('/api/session/:id', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.id, {
      expand: ['subscription']
    });
    res.json({
      id: session.id,
      mode: session.mode,
      status: session.status,
      payment_status: session.payment_status,
      amount_total: session.amount_total,
      currency: session.currency,
      subscription_id: session.subscription?.id || null,
      subscription_status: session.subscription?.status || null
    });
  } catch (error) {
    console.error(error.message);
    res.status(404).json({ error: 'Session not found' });
  }
});

// Extra feature: page par webhook activity dikhane ke liye
app.get('/api/events', (req, res) => res.json(events));

app.listen(3000, '127.0.0.1', () => console.log('Server: ' + baseUrl + '  Swagger: ' + baseUrl + '/api-docs'));
