import Stripe from 'stripe';
import { supabase } from '../../lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function handleStripeWebhook(req: Request) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig || !webhookSecret) {
    return new Response('Webhook signature missing', { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return new Response('Webhook signature verification failed', { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.customer) {
          // Update user's premium status in Supabase
          const { error } = await supabase
            .from('profiles')
            .update({ 
              is_premium: true,
              premium_since: new Date().toISOString(),
              stripe_customer_id: session.customer
            })
            .eq('id', session.client_reference_id);

          if (error) {
            console.error('Error updating user premium status:', error);
            return new Response('Error updating user status', { status: 500 });
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        // Handle subscription cancellation
        const { error } = await supabase
          .from('profiles')
          .update({ 
            is_premium: false,
            premium_since: null 
          })
          .eq('stripe_customer_id', subscription.customer);

        if (error) {
          console.error('Error updating user premium status:', error);
          return new Response('Error updating user status', { status: 500 });
        }
        break;
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Error processing webhook:', err);
    return new Response('Webhook handler failed', { status: 500 });
  }
}
