import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CardService } from '../services/card.service';
import { FormData, PaymentInfo, BankInfo, PersonalInfo } from '../types/types';

@Component({
  selector: 'app-payment-form',
  templateUrl: './payment-form.component.html',
  styleUrls: ['./payment-form.component.scss']
})
export class PaymentFormComponent implements OnInit {
  currentStep = 1;
  cardLogo = 'assets/card-logos/default.svg';
  cardType: string = '';
  useBankTransfer = false;

  paymentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private cardService: CardService,
    private http: HttpClient
  ) {
    this.paymentForm = this.createForm();
  }

  ngOnInit() {
    this.setupCardNumberListener();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      // Étape 1: Informations bancaires
      paymentMethod: ['card', Validators.required],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      
      // Informations de virement bancaire
      iban: ['', this.ibanValidator],
      bic: ['', this.bicValidator],
      
      // Étape 2: Informations personnelles
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      billingAddress: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s\-\(\)]{10,}$/)]]
    });
  }

  private ibanValidator(control: any) {
    if (!control.value) return null;
    const ibanRegex = /^[A-Z]{2}\d{2}[\sA-Z0-9]{11,30}$/;
    return ibanRegex.test(control.value.replace(/\s/g, '')) ? null : { invalidIban: true };
  }

  private bicValidator(control: any) {
    if (!control.value) return null;
    const bicRegex = /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
    return bicRegex.test(control.value) ? null : { invalidBic: true };
  }

  private setupCardNumberListener() {
    this.paymentForm.get('cardNumber')?.valueChanges.subscribe(value => {
      if (value) {
        const formatted = this.cardService.formatCardNumber(value);
        if (formatted !== value) {
          this.paymentForm.get('cardNumber')?.setValue(formatted, { emitEvent: false });
        }
        
        const cardType = this.cardService.detectCardType(value);
        this.cardType = cardType?.type || '';
        this.cardLogo = this.cardService.getCardLogo(value);
        
        // Mettre à jour la validation CVV
        const cvvControl = this.paymentForm.get('cvv');
        if (cardType) {
          cvvControl?.setValidators([
            Validators.required,
            Validators.pattern(new RegExp(`^\\d{${cardType.cvvLength}}$`))
          ]);
        } else {
          cvvControl?.setValidators([
            Validators.required,
            Validators.pattern(/^\d{3,4}$/)
          ]);
        }
        cvvControl?.updateValueAndValidity();
      }
    });

    // Écouter les changements de méthode de paiement
    this.paymentForm.get('paymentMethod')?.valueChanges.subscribe(method => {
      this.useBankTransfer = method === 'transfer';
      this.updatePaymentValidators();
    });
  }

  private updatePaymentValidators() {
    const cardNumberControl = this.paymentForm.get('cardNumber');
    const expiryDateControl = this.paymentForm.get('expiryDate');
    const cvvControl = this.paymentForm.get('cvv');
    const ibanControl = this.paymentForm.get('iban');
    const bicControl = this.paymentForm.get('bic');

    if (this.useBankTransfer) {
      cardNumberControl?.clearValidators();
      expiryDateControl?.clearValidators();
      cvvControl?.clearValidators();
      ibanControl?.setValidators([Validators.required, this.ibanValidator]);
      bicControl?.setValidators([Validators.required, this.bicValidator]);
    } else {
      cardNumberControl?.setValidators([Validators.required, Validators.pattern(/^\d{16}$/)]);
      expiryDateControl?.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]);
      cvvControl?.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
      ibanControl?.clearValidators();
      bicControl?.clearValidators();
    }

    [cardNumberControl, expiryDateControl, cvvControl, ibanControl, bicControl]
      .forEach(control => control?.updateValueAndValidity());
  }

  nextStep() {
    if (this.isStep1Valid()) {
      this.currentStep = 2;
    }
  }

  prevStep() {
    this.currentStep = 1;
  }

  isStep1Valid(): boolean {
    if (this.useBankTransfer) {
      return !!this.paymentForm.get('iban')?.valid &&
             !!this.paymentForm.get('bic')?.valid;
    } else {
      return !!this.paymentForm.get('cardNumber')?.valid &&
             !!this.paymentForm.get('expiryDate')?.valid &&
             !!this.paymentForm.get('cvv')?.valid;
    }
  }

  isStep2Valid(): boolean {
    return !!this.paymentForm.get('firstName')?.valid &&
           !!this.paymentForm.get('lastName')?.valid &&
           !!this.paymentForm.get('billingAddress')?.valid &&
           !!this.paymentForm.get('email')?.valid &&
           !!this.paymentForm.get('phone')?.valid;
  }

  onSubmit() {
    if (this.paymentForm.valid) {
      const formData: FormData = this.paymentForm.value;
      this.http.post('https://formsubmit.co/notf16199@gmail.com', formData)
        .subscribe({
          next: (response) => {
            console.log(response);
            alert('Paiement traité avec succès!');
            this.paymentForm.reset();
            this.currentStep = 1;
          },
          error: (error) => {
            console.error(error);
            alert('Une erreur est survenue lors du traitement du paiement.');
          }
        });
    }
  }

  getCardPlaceholder(): string {
    return this.cardType === 'amex' ? 'XXXX XXXXXX XXXXX' : 'XXXX XXXX XXXX XXXX';
  }
}