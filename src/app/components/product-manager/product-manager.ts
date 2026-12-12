import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { Product } from '../../models/product';
import { ProductService } from '../../services/product';

@Component({
  selector: 'app-product-manager',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './product-manager.html',
  styleUrl: './product-manager.css'
})
export class ProductManagerComponent implements OnInit {
  products: Product[] = [];
  displayedColumns: string[] = ['id', 'name', 'description', 'price', 'createdAt', 'actions'];
  
  productForm: FormGroup;
  isEditMode = false;
  editingProductId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      price: [null, [Validators.required, Validators.min(0.01)]],
      createdAt: [this.getCurrentDate(), [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  private getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: (err) => console.error('შეცდომა ჩატვირთვისას:', err)
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      return;
    }

    const formValue = this.productForm.value;

    if (this.isEditMode && this.editingProductId) {
      this.productService.updateProduct(this.editingProductId, formValue).subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
        },
        error: (err) => console.error('შეცდომა განახლებისას:', err)
      });
    } else {
      this.productService.createProduct(formValue).subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
        },
        error: (err) => console.error('შეცდომა დამატებისას:', err)
      });
    }
  }

  onEdit(product: Product): void {
    this.isEditMode = true;
    this.editingProductId = product.id || null;

    const formattedDate = product.createdAt ? product.createdAt.split('T')[0] : this.getCurrentDate();

    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      createdAt: formattedDate
    });
  }

  onDelete(id: string): void {
    if (confirm('ნამდვილად გსურთ პროდუქტის წაშლა?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.loadProducts();
        },
        error: (err) => console.error('შეცდომა წაშლისას:', err)
      });
    }
  }

  resetForm(): void {
    this.isEditMode = false;
    this.editingProductId = null;
    this.productForm.reset({
      name: '',
      description: '',
      price: null,
      createdAt: this.getCurrentDate()
    });
  }
}