
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PagesRoutingModule } from './pages-routing.module';
import { TeamComponent } from './team/team.component';

@NgModule({
  imports: [
    CommonModule,
    PagesRoutingModule,
    TeamComponent
  ]
})
export class PagesModule { }