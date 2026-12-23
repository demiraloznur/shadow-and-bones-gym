import { initSectionMotion } from './motion/sections.js';
import { initLive } from './three/live.js';
import { initMenu } from './ui/menu.js';
import { initPlans } from './ui/plans.js';
import { initSchedule } from './ui/schedule.js';
import { initSmoothScroll } from './ui/smoothScroll.js';
import { initTrialForm } from './ui/trialForm.js';

initMenu();
initSmoothScroll();
initSchedule();
initPlans();
initTrialForm();
initLive();
initSectionMotion();
