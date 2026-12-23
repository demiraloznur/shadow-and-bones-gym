import { initSectionMotion } from './motion/sections.js';
import { initLive } from './three/live.js';
import { initCurrentSection } from './ui/currentSection.js';
import { initMenu } from './ui/menu.js';
import { initSchedule } from './ui/schedule.js';
import { initSmoothScroll } from './ui/smoothScroll.js';
import { initTrialForm } from './ui/trialForm.js';

initMenu();
initCurrentSection();
initSmoothScroll();
initSchedule();
initTrialForm();
initLive();
initSectionMotion();
