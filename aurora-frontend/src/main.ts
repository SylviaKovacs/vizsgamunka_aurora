
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { registerLocaleData } from '@angular/common';
import localeHu from '@angular/common/locales/hu';
import { appConfig } from './app/app.config';

// Magyar locale regisztralasa
registerLocaleData(localeHu);

bootstrapApplication(AppComponent, appConfig);