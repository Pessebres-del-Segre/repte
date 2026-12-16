import { Component } from '@angular/core';
import {CommonModule} from '@angular/common';

interface TutorialStep {
  title: string;
  description: string;
  image?: string;
  alt?: string;
}

@Component({
  selector: 'app-tutorial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tutorial.component.html',
  styleUrls: ['./tutorial.component.css'],
})
export class TutorialComponent {
  steps: TutorialStep[] = [
    {
      title: 'Passeja pels comerços d’Artesa',
      description:
        'Gaudeix dels carrers i busca els codis QR als aparadors dels comerços participants.',
      image: 'BotigaQuadrat.png',
      alt: 'Il·lustració d’una botiga d’Artesa',
    },
    {
      title: 'Escaneja el QR i completa el refrany',
      description:
        'Cada QR et mostra l’inici d’un refrany català de Nadal. Tria el final correcte per completar-lo!',
      image: 'Llibre.png',
      alt: 'Llibre de refranys',
    },
    {
      title: 'Vota el teu refrany preferit',
      description:
        'Un cop completat, tria quin dels 4 refranys t’agrada més. Els més votats entre tothom pujaran al rànquing!',
      image: 'DioramaQuadrat.png',
      alt: 'Diorama del pessebre',
    },
  ];
}
