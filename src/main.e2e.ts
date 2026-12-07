import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { fixtureProviders } from './testing/fixtures';
bootstrapApplication(AppComponent, { providers: [...appConfig.providers, ...fixtureProviders] }).catch(console.error);
