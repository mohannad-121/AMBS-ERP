import { registerRootComponent } from 'expo';

// the background task must be defined before anything else, at the top level
import './locationTask';
import App from './App';

registerRootComponent(App);
