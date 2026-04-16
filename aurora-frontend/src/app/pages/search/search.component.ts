import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

type SearchItem = {
  title: string;
  route: string;
  description: string;
  keywords: string;
};

const SEARCH_INDEX: SearchItem[] = [
  { title: 'Főoldal', route: '/main', description: 'Bemutatkozás, kiemelt szolgáltatások.', keywords: 'home főoldal aurora beauty' },
  { title: 'Szolgáltatások', route: '/main/services', description: 'Összes szolgáltatás áttekintése.', keywords: 'szolgáltatás lista árak' },
  { title: 'Fodrászat', route: '/main/fodraszat', description: 'Hajvágás, festés, kezelések.', keywords: 'fodrászat hajvágás hajfestés melír balayage' },
  { title: 'Kozmetika', route: '/main/kozmetika', description: 'Arckezelések, bőrápolás.', keywords: 'kozmetika arckezelés hidratáló anti-aging' },
  { title: 'Műköröm', route: '/main/mukorom', description: 'Gél lakk, építés, töltés.', keywords: 'műköröm gél lakk köröm' },
  { title: 'Szempilla', route: '/main/szempilla', description: '1D–6D pillák, töltés.', keywords: 'szempilla 1d 2d 3d volume' },
  { title: 'Sminktetoválás', route: '/main/sminktetovalas', description: 'Szemöldök, szemhéj, ajak.', keywords: 'sminktetoválás microblading powder brows' },
  { title: 'Masszázs', route: '/main/masszazs', description: 'Relax, sport és gyógymasszázs.', keywords: 'masszázs relax sport gyógymasszázs' },
  { title: 'Árak', route: '/main/arak', description: 'Árlista és csomagok.', keywords: 'ár árlista díjak' },
  { title: 'Galéria', route: '/main/galeria', description: 'Munkáink, hangulatképek.', keywords: 'galéria képek' },
  { title: 'Munkatársaink', route: '/main/team', description: 'Szakembereink bemutatása.', keywords: 'munkatársak csapat szakember' },
  { title: 'Kapcsolat', route: '/main/contact', description: 'Elérhetőségek, térkép, üzenetküldés.', keywords: 'kapcsolat cím telefon email térkép' },
  { title: 'Időpontfoglalás', route: '/main/appointment', description: 'Online időpont foglalása.', keywords: 'időpont foglalás' },
  { title: 'Adataim', route: '/main/account', description: 'Profiladatok és beállítások.', keywords: 'profil adataim fiók' },
  { title: 'Időpontjaim', route: '/main/my-appointments', description: 'Saját időpontok kezelése.', keywords: 'időpontjaim foglalásaim' },
  { title: 'Bejelentkezés', route: '/main/login', description: 'Belépés a fiókba.', keywords: 'bejelentkezés login' },
  { title: 'Regisztráció', route: '/main/register', description: 'Új fiók létrehozása.', keywords: 'regisztráció signup' },
  { title: 'ÁSZF', route: '/main/aszf', description: 'Általános szerződési feltételek.', keywords: 'aszf feltételek' },
  { title: 'Adatkezelés', route: '/main/adatkezeles', description: 'Adatkezelési tájékoztató.', keywords: 'adatkezelés adatkezeles adatvédelem gdpr tájékoztató' },
  { title: 'Szalonetikett', route: '/main/szalonetikett', description: 'Etikett és házirend.', keywords: 'szalonetikett házirend' }
];

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit {
  query = '';
  results: SearchItem[] = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParamMap.subscribe((params) => {
      this.query = (params.get('q') || '').trim();
      this.results = this.search(this.query);
    });
  }

  private search(query: string) {
    if (!query) return [];
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    return SEARCH_INDEX.filter((item) => {
      const hay = `${item.title} ${item.description} ${item.keywords}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }
}
