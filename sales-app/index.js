import { registerRootComponent } from 'expo';

// the background tasks must be defined before anything else, at the top level
import './core';
import App from './App';

registerRootComponent(App);
