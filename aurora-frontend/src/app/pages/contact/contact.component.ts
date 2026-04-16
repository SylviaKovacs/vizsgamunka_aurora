
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from '../../services/message.service';
import { AuroraToast } from '../../shared/alerts';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  form: FormGroup;
  success = '';
  error = '';

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.messageService.sendMessage(this.form.value).subscribe({
      next: () => {
        this.success = 'Üzenet elküldve! Köszönjük.';
        AuroraToast.fire({ icon: 'success', title: this.success });
        this.error = '';
        this.form.reset();
      },
      error: () => {
        this.error = 'Hiba történt az üzenet küldésekor.';
        AuroraToast.fire({ icon: 'error', title: this.error });
        this.success = '';
      }
    });
  }
}
