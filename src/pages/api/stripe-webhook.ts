import express, { Request, Response } from 'express';
import { supabase } from '../../lib/supabase';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

const router = express.Router();

const stripeWebhookHandler = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return res.status(400).send('Webhook signature missing');
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body, 
      sig as string, 
      webhookSecret
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send('Webhook signature verification failed');
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.client_reference_id) {
          const { error } = await supabase
            .from('profiles')
            .update({ 
              is_premium: true,
              premium_since: new Date().toISOString(),
              stripe_customer_id: session.customer as string
            })
            .eq('id', session.client_reference_id);

          if (error) {
            console.error('Error updating user premium status:', error);
            return res.status(500).send('Error updating user status');
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const { error } = await supabase
          .from('profiles')
          .update({ 
            is_premium: false, 
            premium_since: null,
            stripe_customer_id: null 
          })
          .eq('stripe_customer_id', customerId);

        if (error) {
          console.error('Error updating user subscription status:', error);
          return res.status(500).send('Error updating subscription status');
        }
        break;
      }

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    // Return a 200 response to acknowledge receipt of the event
    return res.status(200).send('Webhook received');
  } catch (err) {
    console.error('Webhook processing error:', err);
    return res.status(500).send('Webhook processing error');
  }
};

router.post('/stripe-webhook', 
  express.raw({ type: 'application/json' }), 
  stripeWebhookHandler
);

export default router;
