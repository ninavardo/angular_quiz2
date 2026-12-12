import { Component } from '@angular/core';
import { ProductManagerComponent } from './components/product-manager/product-manager';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProductManagerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'Nina N1';
}