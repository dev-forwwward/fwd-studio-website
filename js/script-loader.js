import { mainInit } from './main.js';
import { articleReveal } from './article_reveals.js';
import { formInit } from './form.js';
import { formBtnTextInit } from './form_btn_text.js';
import { heroShowreelInit } from './hero-showreel.js';
import { modalScriptInit } from './modal_script.js';
import { navigationInit } from './navigation.js';
import { projectListInit } from './project-list.js';
import { revealsInit } from './reveals.js';
import { shareInit } from './share.js';
import { swiperInit } from './swiper.js';
import { tabHoverInit } from './tab-hover.js';
import { servicesInit } from './services.js';
import { parallaxInit } from './parallax.js';
import { rowAutoScrollInit } from './row-auto-scroll.js';
import { youIfDirectedInit } from './you-if-directed.js';
import { blogV2Init } from './blog-v2.js';

mainInit();
youIfDirectedInit(); // right after mainInit: independent of the other modules, so a throw in one of them can't stop it
blogV2Init();
heroShowreelInit();
projectListInit();
navigationInit();
swiperInit();
tabHoverInit();
formInit();
revealsInit();
formBtnTextInit();
shareInit();
modalScriptInit();
articleReveal();
servicesInit();
parallaxInit();
rowAutoScrollInit();

console.log("PRD - Loading main scripts loader");