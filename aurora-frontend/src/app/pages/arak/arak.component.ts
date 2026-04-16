
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

type PriceItem = {
  name: string;
  price: string;
  duration?: string;
};

type PriceGroup = {
  title: string;
  items: PriceItem[];
};

@Component({
  selector: 'app-arak',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './arak.component.html',
  styleUrls: ['./arak.component.css']
})
export class ArakComponent {
  groups: PriceGroup[] = [
    {
      title: 'Fodrászat',
      items: [
        { name: 'Női hajvágás', price: '8 500 Ft', duration: '45 perc' },
        { name: 'Férfi hajvágás', price: '5 500 Ft', duration: '30 perc' },
        { name: 'Gyerek hajvágás', price: '4 500 Ft', duration: '30 perc' },
        { name: 'Mosás & szárítás', price: '4 000 Ft', duration: '30 perc' },
        { name: 'Hajfestés', price: '18 000 Ft', duration: '90 perc' },
        { name: 'Melír', price: '22 000 Ft', duration: '120 perc' },
        { name: 'Balayage', price: '35 000 Ft', duration: '180 perc' },
        { name: 'Keratinos hajkezelés', price: '25 000 Ft', duration: '90 perc' },
        { name: 'Hajvégápolás', price: '6 500 Ft', duration: '30 perc' }
      ]
    },
    {
      title: 'Kozmetika',
      items: [
        { name: 'Arctisztítás', price: '12 000 Ft', duration: '60 perc' },
        { name: 'Hidratáló kezelés', price: '14 000 Ft', duration: '60 perc' },
        { name: 'Anti-aging kezelés', price: '18 000 Ft', duration: '75 perc' },
        { name: 'Mezoterápia', price: '20 000 Ft', duration: '45 perc' },
        { name: 'Dermapen kezelés', price: '22 000 Ft', duration: '60 perc' },
        { name: 'Szemöldök formázás', price: '4 000 Ft', duration: '20 perc' },
        { name: 'Szemöldök festés', price: '3 500 Ft', duration: '15 perc' },
        { name: 'Szempilla festés', price: '3 500 Ft', duration: '20 perc' }
      ]
    },
    {
      title: 'Műköröm',
      items: [
        { name: 'Gél lakkozás', price: '6 500 Ft', duration: '45 perc' },
        { name: 'Műköröm építés', price: '14 000 Ft', duration: '120 perc' },
        { name: 'Műköröm töltés', price: '10 000 Ft', duration: '90 perc' },
        { name: 'Műköröm eltávolítás', price: '3 500 Ft', duration: '30 perc' },
        { name: 'Francia gél lakkozás', price: '7 500 Ft', duration: '60 perc' },
        { name: 'Extra díszítés', price: '2 000 Ft', duration: '15 perc' }
      ]
    },
    {
      title: 'Műszempilla',
      items: [
        { name: '1D szett', price: '12 000 Ft', duration: '90 perc' },
        { name: '2D szett', price: '15 000 Ft', duration: '120 perc' },
        { name: '3D szett', price: '18 000 Ft', duration: '150 perc' },
        { name: '1D töltés', price: '7 000 Ft', duration: '60 perc' },
        { name: '2D töltés', price: '8 500 Ft', duration: '75 perc' },
        { name: '3D töltés', price: '10 000 Ft', duration: '90 perc' },
        { name: 'Eltávolítás', price: '4 000 Ft', duration: '30 perc' }
      ]
    },
    {
      title: 'Sminktetoválás',
      items: [
        { name: 'Microblading szemöldök', price: '55 000 Ft', duration: '120 perc' },
        { name: 'Powder brows', price: '65 000 Ft', duration: '150 perc' },
        { name: 'Szemhéj tetoválás', price: '45 000 Ft', duration: '120 perc' },
        { name: 'Ajak tetoválás', price: '70 000 Ft', duration: '180 perc' },
        { name: 'Korrekció (6-8 hét)', price: '20 000 Ft', duration: '90 perc' }
      ]
    },
    {
      title: 'Masszázs',
      items: [
        { name: 'Masszázs – 30 perc', price: '6 000 Ft', duration: '30 perc' },
        { name: 'Masszázs – 60 perc', price: '10 000 Ft', duration: '60 perc' },
        { name: 'Masszázs – 90 perc', price: '14 000 Ft', duration: '90 perc' },
        { name: 'Gyógymasszázs', price: '9 000 Ft', duration: '45 perc' },
        { name: 'Sportmasszázs', price: '12 000 Ft', duration: '60 perc' },
        { name: 'Relax masszázs', price: '9 500 Ft', duration: '60 perc' },
        { name: 'Aromaterápiás masszázs', price: '11 000 Ft', duration: '60 perc' }
      ]
    }
  ];
}