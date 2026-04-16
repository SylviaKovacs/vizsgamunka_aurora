
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

interface ServiceDetail {
  key: string;
  title: string;
  subtitle: string;
  image: string;
  mood: string;
  highlights: string[];
  treatments: { name: string; detail: string }[];
  rituals: string[];
  prepTips: string[];
  aftercare: string[];
  gallery: { src: string; label: string }[];
  accent: string;
}

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './service-detail.component.html',
  styleUrls: ['./service-detail.component.css']
})
export class ServiceDetailComponent implements OnInit {
  service: ServiceDetail | null = null;

  private services: Record<string, ServiceDetail> = {
    fodraszat: {
      key: 'fodraszat',
      title: 'Fodrászat',
      subtitle: 'Forma, fény és személyre szabott stílus - minden vágás a te karakteredet emeli ki.',
      image: 'assets/fodraszat (2).png',
      mood: 'Lágy, nőies vonalak és modern technikák találkozása.',
      highlights: [
        'Személyre szabott konzultáció',
        'Precíz vágástechnika és tartós forma',
        'Prémium ápolás minden lépésben'
      ],
      treatments: [
        { name: 'Női vágás', detail: 'Fazon frissítés, arcformához igazítva.' },
        { name: 'Férfi vágás', detail: 'Letisztult vonalak, modern részletek.' },
        { name: 'Festés és tonizálás', detail: 'Árnyalatok, fények, természetes harmónia.' }
      ],
      rituals: [
        'Professzionális diagnózis a haj állapotáról',
        'Hővédelem és tápláló kezelések',
        'Stílustanácsadás otthoni ápoláshoz'
      ],
      prepTips: [
        'Érkezz tiszta, száraz hajjal, ha nem kérsz hajmosást.',
        'Kedvenc fotóid segítenek a forma pontosításában.',
        'Ha volt korábbi kezelés, jelezd a konzultáción.'
      ],
      aftercare: [
        'Színvédő sampon és hővédelem használata ajánlott.',
        'A frizura formája 6-8 hétig tartja magát.',
        'Heti tápláló pakolás javasolt.'
      ],
      gallery: [
        { src: 'assets/Fodraszat.png', label: 'Előtte' },
        { src: 'assets/luca.png', label: 'Forma' },
        { src: 'assets/petra.png', label: 'Utána' }
      ],
      accent: '#cda4aa'
    },
    kozmetika: {
      key: 'kozmetika',
      title: 'Kozmetika',
      subtitle: 'Bőrápolás, amely nemcsak szépít, hanem feltölt és megnyugtat.',
      image: 'assets/kozm.png',
      mood: 'Tiszta, üde, ragyogó bőr - finom, mégis hatásos kezelések.',
      highlights: [
        'Bőrtípushoz igazított kezelések',
        'Kíméletes, mégis látványos eredmények',
        'Professzionális hatóanyagok'
      ],
      treatments: [
        { name: 'Arctisztítás', detail: 'Mélységi tisztítás és hidratálás.' },
        { name: 'Ragyogásfokozó kezelés', detail: 'Élénkítő, feszesítő hatás.' },
        { name: 'Szemöldökformázás', detail: 'Precíz vonalak, természetes forma.' }
      ],
      rituals: [
        'Bőrdiagnózis és személyes tanácsadás',
        'Nyugtató masszázs a feszültség oldására',
        'Finom fényvédelmi ajánlás'
      ],
      prepTips: [
        'Smink nélkül érkezz, hogy a bőr állapota pontosan látszódjon.',
        'Ha érzékeny a bőröd, jelezd előre.',
        'Kerüld a szoláriumot a kezelés előtt.'
      ],
      aftercare: [
        'Használj fényvédőt, különösen hámlasztás után.',
        'Kerüld a forró szaunát 24 óráig.',
        'Igyál több vizet a hidratálásért.'
      ],
      gallery: [
        { src: 'assets/Kozmetika.png', label: 'Előtte' },
        { src: 'assets/face.jpg', label: 'Kezelés' },
        { src: 'assets/ipl-photofacial-steele-beauty-clinic-header.png', label: 'Utána' }
      ],
      accent: '#b58aa6'
    },
    mukorom: {
      key: 'mukorom',
      title: 'Műköröm',
      subtitle: 'Letisztult elegancia vagy merész design - mindig kifogástalanul.',
      image: 'assets/Mukorom.png',
      mood: 'Precíz vonalak, modern textúrák, hosszan tartó ragyogás.',
      highlights: [
        'Tartós, mégis természetes hatás',
        'Egyedi design minden vendégnek',
        'Kíméletes technika, erősített körmök'
      ],
      treatments: [
        { name: 'Műköröm építés', detail: 'Forma és hossz egyedi igényekhez.' },
        { name: 'Töltés', detail: 'Tökéletes frissítés 3-4 hetente.' },
        { name: 'Gél lakkozás', detail: 'Fényes, kopásálló felület.' }
      ],
      rituals: [
        'Kézápolás és körömbőr kezelés',
        'Formaválasztás a kézformához igazítva',
        'Ápolási tippek a tartósságért'
      ],
      prepTips: [
        'Érkezz korábbi lakk nélkül, ha lehet.',
        'Ha sérült a köröm, jelezd előre.',
        'Hozd magaddal az inspirációs képeket.'
      ],
      aftercare: [
        'Használj körömolajat naponta.',
        'Kerüld a túlzott vegyszeres terhelést.',
        'Időben érkezz a töltésre a tartósságért.'
      ],
      gallery: [
        { src: 'assets/Mukorom.png', label: 'Előtte' },
        { src: 'assets/kinga.png', label: 'Design' },
        { src: 'assets/Mukorom.png', label: 'Utána' }
      ],
      accent: '#c19aa3'
    },
    szempilla: {
      key: 'szempilla',
      title: 'Műszempilla',
      subtitle: 'Kifejező tekintet, természetes hatás vagy extra dúsítás - te döntesz.',
      image: 'assets/Muszempilla.png',
      mood: 'Finom részletek, könnyed volumen, tartós eredmény.',
      highlights: [
        'Szemformához igazított ív',
        'Könnyű, kényelmes viselhetőség',
        'Hosszan tartó ragyogás'
      ],
      treatments: [
        { name: '1D klasszikus', detail: 'Természetes, elegáns megjelenés.' },
        { name: '2D-3D volume', detail: 'Dúsabb hatás, mégis könnyű érzet.' },
        { name: 'Töltés', detail: 'Frissítés 2-3 hetente.' }
      ],
      rituals: [
        'Konzultáció a kívánt hatásról',
        'Precíz felhelyezés, kíméletes anyagok',
        'Utóápolási tanácsok'
      ],
      prepTips: [
        'Smink nélkül érkezz, főleg szemkörnyéken.',
        'Ne használj olajos lemosót a kezelés előtt.',
        'Ha kontaktlencsét viselsz, hozd magaddal a tokot.'
      ],
      aftercare: [
        '24 óráig ne érje víz a pillákat.',
        'Olajmentes lemosót használj.',
        'Ne dörzsöld a szemedet.'
      ],
      gallery: [
        { src: 'assets/Muszempilla.png', label: 'Előtte' },
        { src: 'assets/lili.png', label: 'Volumen' },
        { src: 'assets/Muszempilla.png', label: 'Utána' }
      ],
      accent: '#cda4aa'
    },
    sminktetovalas: {
      key: 'sminktetovalas',
      title: 'Sminktetoválás',
      subtitle: 'Finom kontúr, természetes árnyalatok - időtálló szépség.',
      image: 'assets/Sminktetovalas.png',
      mood: 'Tartós elegancia, precíz tervezéssel és biztonságos eljárással.',
      highlights: [
        'Személyre szabott forma és szín',
        'Hosszan tartó, természetes hatás',
        'Steril, biztonságos környezet'
      ],
      treatments: [
        { name: 'Szemöldök tetoválás', detail: 'Púderes vagy szálas technika.' },
        { name: 'Ajakkontúr', detail: 'Finom tónus, telt hatás.' },
        { name: 'Szemhéj kontúr', detail: 'Kifejező, mégis visszafogott.' }
      ],
      rituals: [
        'Előrajzolás és formaegyeztetés',
        'Színpróba és bőrtípus felmérés',
        'Utóápolási csomag átadása'
      ],
      prepTips: [
        'Kezelés előtt 24 órával ne fogyassz alkoholt.',
        'Napbarnított bőrrel kerüld a kezelést.',
        'Ha korábbi tetoválásod van, jelezd.'
      ],
      aftercare: [
        'Kerüld a napfényt 7-10 napig.',
        'Ne dörzsöld és ne kapargasd a bőrt.',
        'Használd az ajánlott krémet.'
      ],
      gallery: [
        { src: 'assets/Sminktetovalas.png', label: 'Előtte' },
        { src: 'assets/julia.png', label: 'Finomítás' },
        { src: 'assets/Sminktetovalas.png', label: 'Utána' }
      ],
      accent: '#b8929f'
    },
    masszazs: {
      key: 'masszazs',
      title: 'Masszázs',
      subtitle: 'Feszültségoldás, regeneráció és teljes testi-lelki feltöltődés.',
      image: 'assets/Gemini_Generated_Image_ku7eueku7eueku7e.png',
      mood: 'Nyugodt ritmus, finom illatok, mély relaxáció.',
      highlights: [
        'Stresszoldó, regeneráló technikák',
        'Izomlazítás és jobb közérzet',
        'Nyugalom és energiabomba egyszerre'
      ],
      treatments: [
        { name: 'Relaxáló masszázs', detail: 'Finom, nyugtató mozdulatok.' },
        { name: 'Svéd masszázs', detail: 'Intenzívebb izomlazítás.' },
        { name: 'Sportmasszázs', detail: 'Aktív életmódhoz igazítva.' }
      ],
      rituals: [
        'Rövid állapotfelmérés',
        'Illóolaj kiválasztás',
        'Relaxációs levezetés'
      ],
      prepTips: [
        'Érkezz kényelmes ruhában.',
        'Kezelés előtt ne egyél nehéz ételt.',
        'Jelezd, ha érzékeny terület van.'
      ],
      aftercare: [
        'Igyál több folyadékot a kezelés után.',
        'Kerüld az intenzív edzést aznap.',
        'Adj időt a szervezet regenerálódásának.'
      ],
      gallery: [
        { src: 'assets/Masszazs.png', label: 'Előtte' },
        { src: 'assets/adam.png', label: 'Relax' },
        { src: 'assets/Masszazs.png', label: 'Utána' }
      ],
      accent: '#bfa2a8'
    }
  };

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const key = this.route.snapshot.data['serviceKey'] as string;
    this.service = this.services[key] || null;
  }
}