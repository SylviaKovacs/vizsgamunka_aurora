
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface GalleryImage {
  src: string;
  alt: string;
  area: string;
  category: string;
}

@Component({
  selector: 'app-galeria',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './galeria.component.html',
  styleUrls: ['./galeria.component.css']
})
export class GaleriaComponent {
  categories = [
    'Összes',
    'Szalon',
    'Szolgáltatások',
    'Szakemberek'
  ];
  selectedCategory = this.categories[0];

    images: GalleryImage[] = [
    { src: 'assets/hangulat.png', alt: 'Szalon hangulat', area: 'a', category: 'Szalon' },
    { src: 'assets/alist-budapest-fodrasz-marcsi-hajfestes.png', alt: 'Hajfestés referencia', area: 'b', category: 'Szolgáltatások' },
    { src: 'assets/alist-budapest-fodrasz-marcsi-hajfestes-balayage.png', alt: 'Balayage referencia', area: 'c', category: 'Szolgáltatások' },
    { src: 'assets/hajfestes-sikari-emese-17-kerulet-fodraszat.jpg', alt: 'Hajfestés referencia 2', area: 'd', category: 'Szolgáltatások' },
    { src: 'assets/muszempilla-epites-kozben.jpeg', alt: 'Műszempilla referencia', area: 'e', category: 'Szolgáltatások' },
    { src: 'assets/sminktetovalas-veszpremben-831f3af0.jpg', alt: 'Sminktetoválás referencia', area: 'f', category: 'Szolgáltatások' },
    { src: 'assets/Kozmetikai arckezelé.png', alt: 'Kozmetikai arckezelés referencia', area: 'g', category: 'Szolgáltatások' },
    { src: 'assets/Kozmetikai keze.png', alt: 'Kozmetikai kezelés referencia', area: 'h', category: 'Szolgáltatások' },
    { src: 'assets/Kozmetikai kezelés k.png', alt: 'Kozmetikai kezelés referencia 2', area: 'i', category: 'Szolgáltatások' },
    { src: 'assets/luca.png', alt: 'Luca', area: 'j', category: 'Szakemberek' },
    { src: 'assets/petra.png', alt: 'Petra', area: 'k', category: 'Szakemberek' },
    { src: 'assets/dori.png', alt: 'Dóri', area: 'l', category: 'Szakemberek' },
    { src: 'assets/kinga.png', alt: 'Kinga', area: 'm', category: 'Szakemberek' },
    { src: 'assets/lili.png', alt: 'Lili', area: 'n', category: 'Szakemberek' },
    { src: 'assets/julia.png', alt: 'Júlia', area: 'o', category: 'Szakemberek' },
    { src: 'assets/adam.png', alt: 'Ádám', area: 'p', category: 'Szakemberek' },
    { src: 'assets/Kozmetikus nő ultrah.png', alt: 'Kozmetikus kezelés referencia', area: 'q', category: 'Részletek' },
    { src: 'assets/shutterstock_568820452-scaled.jpg', alt: 'Szalon részlet', area: 'r', category: 'Részletek' }
  ];

  selectedIndex: number | null = null;

  get filteredImages() {
    if (this.selectedCategory === this.categories[0]) return this.images;
    return this.images.filter(img => img.category === this.selectedCategory);
  }

  get selectedImage() {
    if (this.selectedIndex === null) return null;
    return this.filteredImages[this.selectedIndex] || null;
  }

  setCategory(category: string) {
    this.selectedCategory = category;
    this.selectedIndex = null;
  }

  openImage(index: number) {
    if (index < 0 || index >= this.filteredImages.length) {
      this.selectedIndex = null;
      return;
    }
    this.selectedIndex = index;
  }

  closeImage() {
    this.selectedIndex = null;
  }

  nextImage() {
    if (this.selectedIndex === null) return;
    this.selectedIndex = (this.selectedIndex + 1) % this.filteredImages.length;
  }

  prevImage() {
    if (this.selectedIndex === null) return;
    this.selectedIndex =
      (this.selectedIndex - 1 + this.filteredImages.length) % this.filteredImages.length;
  }
}