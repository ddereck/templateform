import { Injectable } from '@angular/core';

export interface CardPattern {
  type: string;
  pattern: RegExp;
  length: number;
  cvvLength: number;
  logo: string;
}

@Injectable({
  providedIn: 'root'
})
export class CardService {
  private cardPatterns: CardPattern[] = [
    {
      type: 'visa',
      pattern: /^4/,
      length: 16,
      cvvLength: 3,
      logo: 'assets/card-logos/visa.svg'
    },
    {
      type: 'mastercard',
      pattern: /^5[1-5]/,
      length: 16,
      cvvLength: 3,
      logo: 'assets/card-logos/mastercard.svg'
    },
    {
      type: 'amex',
      pattern: /^3[47]/,
      length: 15,
      cvvLength: 4,
      logo: 'assets/card-logos/amex.svg'
    },
    {
      type: 'discover',
      pattern: /^6(?:011|5)/,
      length: 16,
      cvvLength: 3,
      logo: 'assets/card-logos/discover.svg'
    }
  ];

  detectCardType(cardNumber: string): CardPattern | null {
    const cleanedNumber = cardNumber.replace(/\s/g, '');
    return this.cardPatterns.find(pattern => 
      pattern.pattern.test(cleanedNumber)
    ) || null;
  }

  formatCardNumber(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    const cardType = this.detectCardType(cleaned);
    const maxLength = cardType?.length || 16;
    
    return cleaned
      .substring(0, maxLength)
      .replace(/(.{4})/g, '$1 ')
      .trim();
  }

  getCardLogo(cardNumber: string): string {
    const cardType = this.detectCardType(cardNumber);
    return cardType?.logo || 'assets/card-logos/default.svg';
  }
}