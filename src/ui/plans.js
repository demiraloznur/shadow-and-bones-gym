import { PLANS, formatPrice } from '../data/plans.js';

/** Fiyatları plan kartlarındaki yerlerine yazar. */
export function initPlans() {
  for (const { id, price } of PLANS) {
    document.querySelector(`[data-plan-price="${id}"]`).textContent = formatPrice(price);
  }
}
