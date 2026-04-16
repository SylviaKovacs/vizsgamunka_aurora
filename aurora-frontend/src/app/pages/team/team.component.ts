
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface TeamMember {
  name: string;
  role: string;
  image: string;
  description: string;
  tags: string[];
}

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './team.component.html',
  styleUrls: ['./team.component.css']
})
export class TeamComponent {
  currentIndex = 0;

  team: TeamMember[] = [
    {
      name: 'Luca',
      role: 'Fodrászat',
      tags: ['Női fazon', 'Pasztell', 'Styling'],
      image: 'assets/luca.png',
      description: 'Kreatív fodrász, aki a természetes szépséget emeli ki. Imádja a pasztell árnyalatokat és a hajformázás finom részleteit.'
    },
    {
      name: 'Petra',
      role: 'Fodrászat',
      tags: ['Balayage', 'Francia bob', 'Színárnyalat'],
      image: 'assets/petra.png',
      description: 'Modern stílusok mestere, balayage és francia bob specialistája. Minden frizura mögött egy karaktert lát.'
    },
    {
      name: 'Dóri',
      role: 'Kozmetika',
      tags: ['Bőrdiagnózis', 'Tisztítás', 'Ragyogás'],
      image: 'assets/dori.png',
      description: 'Bőrterapeuta, aki minden vendég bőrtípusát egyedileg kezeli. A tudományos alapú szépségápolás híve.'
    },
    {
      name: 'Kinga',
      role: 'Műköröm',
      tags: ['Gél', 'Design', 'Erősítés'],
      image: 'assets/kinga.png',
      description: 'Körömművész, aki minden körömben egy kis történetet lát. Precíz, kreatív és mindig naprakész a trendekben.'
    },
    {
      name: 'Lili',
      role: 'Műszempilla',
      tags: ['Volumen', 'Természetes', 'Töltés'],
      image: 'assets/lili.png',
      description: 'Szempilla stylist, aki a tekintet varázsát építi. A természetes hatás és a tartósság mestere.'
    },
    {
      name: 'Júlia',
      role: 'Sminktetoválás',
      tags: ['Szemöldök', 'Ajak', 'Szemhéj'],
      image: 'assets/julia.png',
      description: '10 éve Budapesten élő sminktetováló mester, aki minden nő egyedi szépségét emeli ki.'
    },
    {
      name: 'Ádám',
      role: 'Masszázs',
      tags: ['Relax', 'Svéd', 'Sport'],
      image: 'assets/adam.png',
      description: 'Test és lélek harmóniáját segítő masszőr. Nyugodt energiája és erős keze minden vendéget feltölt.'
    }
  ];

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.team.length;
  }

  prevSlide() {
    this.currentIndex = (this.currentIndex - 1 + this.team.length) % this.team.length;
  }

  ngOnInit() {
    setInterval(() => {
      this.nextSlide();
    }, 5000);
  }
}