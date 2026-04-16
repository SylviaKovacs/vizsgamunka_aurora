
import { Component, OnInit } from '@angular/core';
import { ServiceService } from '../../services/service.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-services',
  standalone: true,
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.css'],
  imports: [CommonModule, RouterModule]
})
export class ServicesComponent implements OnInit {
  services: any[] = [];
  errorMessage: string = '';

  constructor(private serviceService: ServiceService) {}

  ngOnInit(): void {
    this.serviceService.getAllServices().subscribe({
      next: (data: any) => {
        this.services = data;
      },
      error: () => {
        this.errorMessage = 'Nem sikerült betölteni a szolgáltatásokat.';
        AuroraToast.fire({ icon: 'error', title: this.errorMessage });
      }
    });
  }
}
