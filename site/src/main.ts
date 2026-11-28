import 'lenis/dist/lenis.css';
import './styles.css';
import {applySchedule} from './schedule';
import {initShell} from './shell';
import {initHome} from './home';
import {initAbout, initFilm, initFilms, initQuestions} from './pages';
import {initLabs} from './labs';
import {initGame} from './game';

/* Every page shares one shell (header, menu, transitions, cursor, reveals, loop);
   each page then wakes up only the parts it actually has. */
applySchedule();
initShell();

const page = document.body.dataset.page;
if (page === 'home') initHome();
if (page === 'films') (document.querySelector('.fhero') ? initFilm : initFilms)();
if (page === 'labs') initLabs();
if (page === 'play') initGame();
if (page === 'questions') initQuestions();
if (page === 'about') initAbout();
