// ✅ Fix pour libs qui utilisent "global" (Node) dans le navigateur
// (sockjs/stomp ou dépendances)
(window as any).global = window;

import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig)
  .catch(err => console.error(err));