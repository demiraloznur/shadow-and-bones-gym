import { PLANS, formatPrice } from '../data/plans.js';
import { emit } from './events.js';

/**
 * Fiyatları plan kartlarına yazar.
 * "Planı seç" tıklanınca "plan:selected" olayı yayınlar; detail, seçilen plandır.
 */
export function initPlans() {
  for (const plan of PLANS) {
    const card = document.querySelector(`[data-plan="${plan.id}"]`);
    card.querySelector('.plan__price').textContent = formatPrice(plan.price);
    card.querySelector('.button').addEventListener('click', () => emit('plan:selected', plan));
  }
}
